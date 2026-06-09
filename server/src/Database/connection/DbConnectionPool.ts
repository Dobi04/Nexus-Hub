import mysql, { Pool, PoolConnection } from "mysql2/promise";
import dotenv from "dotenv";
import { DbNode } from "../../Domain/models/DbNode";
import { NodeStatus } from "../../Domain/enums/NodeStatus";
import { HEALTH_CHECK_TIMEOUT, HEALTH_CHECK_INTERVAL_MS } from "../../Domain/constants/Constants";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { DbHealth } from "../../Domain/types/DbHealth";

dotenv.config();

const DB_NAME = process.env.DB_NAME ?? "nexushub_dp";

const masterPool: Pool = mysql.createPool({
  host:     process.env.DB_MASTER_HOST     ?? "localhost",
  port:     parseInt(process.env.DB_MASTER_PORT ?? "3306", 10),
  user:     process.env.DB_MASTER_USER     ?? "root",
  password: process.env.DB_MASTER_PASSWORD ?? "",
  database: process.env.DB_MASTER_NAME     ?? DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: HEALTH_CHECK_TIMEOUT,
});

const slave1Pool: Pool = mysql.createPool({
  host:     process.env.DB_SLAVE1_HOST     ?? "localhost",
  port:     parseInt(process.env.DB_SLAVE1_PORT ?? "3307", 10),
  user:     process.env.DB_SLAVE1_USER     ?? "root",
  password: process.env.DB_SLAVE1_PASSWORD ?? "",
  database: process.env.DB_SLAVE1_NAME     ?? DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: HEALTH_CHECK_TIMEOUT,
});

const slave2Pool: Pool = mysql.createPool({
  host:     process.env.DB_SLAVE2_HOST     ?? "localhost",
  port:     parseInt(process.env.DB_SLAVE2_PORT ?? "3308", 10),
  user:     process.env.DB_SLAVE2_USER     ?? "root",
  password: process.env.DB_SLAVE2_PASSWORD ?? "",
  database: process.env.DB_SLAVE2_NAME     ?? DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: HEALTH_CHECK_TIMEOUT,
});

interface NodeInfo { name: string; pool: Pool; node: DbNode; }

export class DbManager {
  private master: NodeInfo;
  private readonly slaves: NodeInfo[];
  private slaveRrIndex: number = 0;
  private healthTimer: NodeJS.Timeout | null = null;
  private isPromoting: boolean = false;

  public constructor(private readonly logger: ILoggerService) {
    this.master = {
      name: "master", pool: masterPool,
      node: new DbNode("master", process.env.DB_MASTER_HOST ?? "localhost", parseInt(process.env.DB_MASTER_PORT ?? "3306", 10)),
    };
    this.slaves = [
      { name: "slave1", pool: slave1Pool, node: new DbNode("slave1", process.env.DB_SLAVE1_HOST ?? "localhost", parseInt(process.env.DB_SLAVE1_PORT ?? "3307", 10)) },
      { name: "slave2", pool: slave2Pool, node: new DbNode("slave2", process.env.DB_SLAVE2_HOST ?? "localhost", parseInt(process.env.DB_SLAVE2_PORT ?? "3308", 10)) },
    ];
  }

  private async checkNode(info: NodeInfo): Promise<void> {
    const start = Date.now();
    let conn: PoolConnection | null = null;
    try {
      conn = await info.pool.getConnection();
      await conn.query("SELECT 1");
      const ms = Date.now() - start;
      info.node.status = ms > HEALTH_CHECK_TIMEOUT ? NodeStatus.DEGRADED : NodeStatus.HEALTHY;
    } catch (err) {
      info.node.status = NodeStatus.OFFLINE;
      info.node.failedWrites++;
      this.logger.warn("DB", `Node ${info.name} failed health check`);
    } finally {
      if (conn) conn.release();
      info.node.lastCheck = new Date();
    }
  }

  public async runHealthCheck(): Promise<void> {

    // SACUVAJ PRETHODNE STATUSE
    const previousStatuses = new Map<string, NodeStatus>();

    [this.master, ...this.slaves].forEach(node => {
      previousStatuses.set(node.name, node.node.status);
    });

    // HEALTH CHECK
    await Promise.all(
      [this.master, ...this.slaves].map(n => this.checkNode(n))
    );

    this.logger.info(
      "DB",
      [this.master, ...this.slaves]
        .map(n => `${n.name}=${n.node.status}`)
        .join(" | ")
    );

    // AKTIVNI MASTER PAO
    if (this.master.node.status === NodeStatus.OFFLINE) {
      this.triggerAutomaticFailover();
      return;
    }

    // ORIGINALNI MASTER JE NODE NA PORTU 3306
    const originalMaster = this.slaves.find(
      s => s.node.port === 3306
    );

    if (!originalMaster) {
      return;
    }

    const previousStatus = previousStatuses.get(originalMaster.name);

    // DETEKTUJ POVRATAK MASTERA
    const masterRecovered =
      previousStatus === NodeStatus.OFFLINE &&
      originalMaster.node.status === NodeStatus.HEALTHY;

    if (
      masterRecovered &&
      this.master.node.port !== 3306 &&
      !this.isPromoting
    ) {

      this.logger.warn(
        "RECOVERY",
        "Original master recovered. Reconfiguring replication..."
      );

      await this.recoverOriginalMaster();
    }
  }

private async recoverOriginalMaster(): Promise<void> {
  try {
    const originalMaster = this.slaves.find(s => s.node.port === 3306);

    if (!originalMaster) {
      this.logger.error("RECOVERY", "Original master not found in slave list");
      return;
    }

    this.logger.warn("RECOVERY", "Restoring original master as PRIMARY...");

    // 1. GET CURRENT MASTER BINLOG (trenutni aktivni master)
    const currentMasterConn = await mysql.createConnection({
      host: this.master.node.host,
      port: this.master.node.port,
      user: process.env.DB_MASTER_USER ?? "root",
      password: process.env.DB_MASTER_PASSWORD ?? "root1234",
    });

    const [masterRows]: any = await currentMasterConn.query("SHOW MASTER STATUS");

    const masterStatus = masterRows?.[0];

    if (!masterStatus?.File || masterStatus?.Position == null) {
      throw new Error("Failed to fetch current master status");
    }

    await currentMasterConn.end();

    // 2. STOP OLD SLAVE REPLICATION ON ORIGINAL MASTER
    const originalConn = await mysql.createConnection({
      host: originalMaster.node.host,
      port: originalMaster.node.port,
      user: process.env.DB_MASTER_USER ?? "root",
      password: process.env.DB_MASTER_PASSWORD ?? "root1234",
    });

    await originalConn.query("STOP REPLICA");
    await originalConn.query("RESET REPLICA ALL");

    await originalConn.query("SET GLOBAL read_only = OFF");
    await originalConn.query("SET GLOBAL super_read_only = OFF");

    await originalConn.end();

    // 3. SWAP ROLES (CRITICAL)
    const oldMaster = this.master;

    this.master = {
      name: originalMaster.name,
      pool: originalMaster.pool,
      node: originalMaster.node,
    };

    // remove original master from slaves
    this.slaves.splice(
      this.slaves.findIndex(s => s.node.port === 3306),
      1
    );

    // old master becomes slave
    this.slaves.push(oldMaster);

    this.logger.info(
      "RECOVERY",
      "Original master promoted back to MASTER in memory"
    );

    // 4. RECONFIGURE ALL SLAVES TO NEW MASTER (IMPORTANT FIX)
   const newMasterConn = await mysql.createConnection({
      host: this.master.node.host,
      port: this.master.node.port,
      user: process.env.DB_MASTER_USER ?? "root",
      password: process.env.DB_MASTER_PASSWORD ?? "root1234",
    });

    const [newMasterRows]: any = await newMasterConn.query("SHOW MASTER STATUS");

    const newMasterStatus = newMasterRows?.[0];

    if (!newMasterStatus?.File || newMasterStatus?.Position == null) {
      throw new Error("Failed to fetch current master status");
    }

    await currentMasterConn.end();
    const binlogFile = newMasterStatus.File;
    const binlogPos = newMasterStatus.Position;
    await this.reconfigureSlaves(binlogFile, binlogPos);

  } catch (err) {
    this.logger.error("RECOVERY", "Failed to recover original master", err);
  }
}

  public async init(): Promise<void> {
    await this.runHealthCheck();
    this.healthTimer = setInterval(() => void this.runHealthCheck(), HEALTH_CHECK_INTERVAL_MS);
  }

  /** All writes (INSERT/UPDATE/DELETE) → Master only */
  public async getWriteConnection(): Promise<{ success: true, conn: PoolConnection; nodeName: string } | {success: false, message: 'MASTER_FAILOVER' | 'MASTER_OFFLINE' | 'CONNECTION_FAILED'}> {
    if (this.isPromoting) {
        this.logger.warn("DB", "Write blocked: Failover in progress");
        return {success: false, message: 'MASTER_FAILOVER'};
    }

    if (this.master.node.status === NodeStatus.OFFLINE) {
      this.logger.error("DB", "Master is OFFLINE — write not possible");
      return {success: false, message: 'MASTER_OFFLINE'};
    }
    try {
      const conn = await this.master.pool.getConnection();
      this.master.node.successfulWrites++;
      return { success: true, conn, nodeName: this.master.name };
    } catch (err) {
      this.master.node.status = NodeStatus.OFFLINE;
      this.master.node.failedWrites++;
      this.logger.error("DB", "Failed to connect to master", err);
      this.triggerAutomaticFailover();
      return {success: false, message: 'CONNECTION_FAILED'};
    }
  }

  /** All reads (SELECT) → Round-Robin slaves, fallback to Master */
  //Ovo se moralo malo promeniti zbog jer se degraded cvorovi nisu uzeli u obzir
  public async getReadConnection(): Promise<{ success: true, conn: PoolConnection; nodeName: string } | {success: false, message: 'MASTER_FAILOVER' | 'MASTER_OFFLINE' | 'CONNECTION_FAILED'}> {
    const n = this.slaves.length;
    
    //Prvo se proveravaju samo healthy cvorovi
    for (let i = 0; i < n; i++) {
      const idx = (this.slaveRrIndex + i) % n;
      const info = this.slaves[idx];
      if (info.node.status === NodeStatus.OFFLINE) continue;
      
      if (info.node.status === NodeStatus.HEALTHY) {
        try {
          const conn = await info.pool.getConnection();
          this.slaveRrIndex = (idx + 1) % n;
          info.node.successfulWrites++;
          return { success: true, conn, nodeName: info.name };
        } catch (err) {
          info.node.status = NodeStatus.OFFLINE;
          info.node.failedWrites++;
          this.logger.warn("DB", `Slave ${info.name} unreachable, trying next`);
        }
      }
    }

    //Ako nema healthy cvorova, koriste se degraded cvorovi, u specifikaciji: "Koristi se samo ako nema healthy čvorova."
    for (let i = 0; i < n; i++) {
      const idx = (this.slaveRrIndex + i) % n;
      const info = this.slaves[idx];
      if (info.node.status === NodeStatus.OFFLINE) continue;
      if (info.node.status === NodeStatus.DEGRADED) {
        try {
          const conn = await info.pool.getConnection();
          this.slaveRrIndex = (idx + 1) % n;
          info.node.successfulWrites++;
          this.logger.warn("DB", `Using slave ${info.name} as last resort.`);
          return { success: true, conn, nodeName: info.name };
        } catch (err) {
          info.node.status = NodeStatus.OFFLINE;
          info.node.failedWrites++;
          this.logger.warn("DB", `Slave ${info.name} unreachable, trying next`);
        }
      }
    }

    // Fallback to master
    this.logger.warn("DB", "All slaves offline — falling back to master for read");
    if (this.master.node.status === NodeStatus.OFFLINE) {
      this.logger.error("DB", "Master also offline — read not possible");
      return {success: false, message: 'MASTER_OFFLINE'};
    }
    try {
      const conn = await this.master.pool.getConnection();
      this.master.node.successfulWrites++;
      return { success: true, conn, nodeName: this.master.name };
    } catch (err) {
      this.master.node.status = NodeStatus.OFFLINE;
      this.logger.error("DB", "Failed to connect to master for fallback read", err);
      return {success: false, message: 'CONNECTION_FAILED'};
    }
  }

  public startHealthCheck(interval: number = HEALTH_CHECK_INTERVAL_MS): void {
    if(this.healthTimer) clearInterval(this.healthTimer);
    this.healthTimer = setInterval(async () => { await this.runHealthCheck(); }, interval);
  }

  public async promoteSlaveToMaster(slaveIndex: number): Promise<boolean> {

    const newMasterCandidate = this.slaves[slaveIndex];

    if (!newMasterCandidate) {
      this.logger.error( "FAILOVER",  `Cannot promote slave at index ${slaveIndex} - Not found` );
      return false;
    }

    this.isPromoting = true;

    this.logger.warn(
      "FAILOVER",
      `Starting promotion of ${newMasterCandidate.name} to Master...`
    );

    try {

      // CONNECT TO NEW MASTER CANDIDATE
      const rootConn = await mysql.createConnection({
        host: newMasterCandidate.node.host,
        port: newMasterCandidate.node.port,
        user: process.env.DB_MASTER_USER ?? "root",
        password: process.env.DB_MASTER_PASSWORD ?? "root1234",
      });

      await rootConn.query("STOP REPLICA");
      await rootConn.query("RESET REPLICA ALL");
      await rootConn.query("SET GLOBAL read_only = OFF");
      await rootConn.query("SET GLOBAL super_read_only = OFF");

      await rootConn.query(`CREATE USER IF NOT EXISTS 'replicator'@'%'  IDENTIFIED BY 'repl1234'`);

      await rootConn.query(`  GRANT REPLICATION SLAVE, REPLICATION CLIENT ON *.* TO 'replicator'@'%'`);

      await rootConn.query(`FLUSH PRIVILEGES`);

      // GET CURRENT MASTER STATUS
      const [masterRows]: any = await rootConn.query("SHOW MASTER STATUS");

      const masterStatus = masterRows?.[0];

      if (!masterStatus?.File || masterStatus?.Position == null) {
        throw new Error(
          "Could not retrieve SHOW MASTER STATUS from promoted slave"
        );
      }

      const binlogFile = masterStatus.File;
      const binlogPos = masterStatus.Position;

      await rootConn.end();

      // SAVE OLD MASTER
      const oldMaster = this.master;

      // PROMOTE NEW MASTER IN MEMORY
      this.master = {
        name: newMasterCandidate.name,
        pool: newMasterCandidate.pool,
        node: newMasterCandidate.node,
      };

      // REMOVE PROMOTED SLAVE
      this.slaves.splice(slaveIndex, 1);

      // ADD OLD MASTER TO SLAVES
      this.slaves.push(oldMaster);

      this.logger.info("FAILOVER", `Successfully promoted ${newMasterCandidate.name} to Master`);

      // RECONFIGURE ALL SLAVES
      await this.reconfigureSlaves(binlogFile, binlogPos );

      return true;

    } catch (err) {

      this.logger.error( "FAILOVER", "Critical error during promotion!",  err );

      return false;

    } finally {
      this.isPromoting = false;
    }
  }

  private async reconfigureSlaves(binlogFile: string,binlogPos: number): Promise<void> {

    // DETERMINE DOCKER HOSTNAME OF CURRENT MASTER
    let masterHost = "mysql-master";

    if (this.master.node.port === 3307) {
      masterHost = "mysql-slave1";
    }

    if (this.master.node.port === 3308) {
      masterHost = "mysql-slave2";
    }

    this.logger.warn( "REPLICATION", `New replication source is ${masterHost}:3306` );

    for (const slave of this.slaves) {

      try {

        this.logger.info(
          "REPLICATION",
          `Reconfiguring ${slave.name}...`
        );

        const conn = await mysql.createConnection({
          host: slave.node.host,
          port: slave.node.port,
          user: process.env.DB_MASTER_USER ?? "root",
          password: process.env.DB_MASTER_PASSWORD ?? "root1234",
        });

        // STOP OLD REPLICATION
        await conn.query("STOP REPLICA");

        // CLEAR OLD CONFIG
        await conn.query("RESET REPLICA ALL");

        // CONFIGURE NEW MASTER
        await conn.query(
          `
          CHANGE REPLICATION SOURCE TO
            SOURCE_HOST = ?,
            SOURCE_PORT = ?,
            SOURCE_USER = ?,
            SOURCE_PASSWORD = ?,
            SOURCE_LOG_FILE = ?,
            SOURCE_LOG_POS = ?,
            GET_SOURCE_PUBLIC_KEY = 1
          `,
          [
            masterHost,
            3306,
            "replicator",
            "repl1234",
            binlogFile,
            binlogPos
          ]
        );

        // START REPLICATION
        await conn.query("START REPLICA");

        // VERIFY
        const [statusRows]: any = await conn.query(
          "SHOW REPLICA STATUS"
        );

        const status = statusRows?.[0];

        this.logger.info("REPLICATION",`${slave.name} => IO=${status?.Replica_IO_Running}, SQL=${status?.Replica_SQL_Running}`);

        if (  status?.Replica_IO_Running !== "Yes" || status?.Replica_SQL_Running !== "Yes"
        ) {

          this.logger.error( "REPLICATION",  `${slave.name} replication failed: ${status?.Last_IO_Error || status?.Last_SQL_Error}` );
        }

        await conn.end();

      } catch (err) {

        this.logger.error( "REPLICATION", `Failed to reconfigure ${slave.name}`,  err );
      }
    }
  }


  public getHealthStatus(): DbHealth {
    let systemStatus: "OK" | "DEGRADED" | "FAILOVER" | "ERROR" = "OK";

    if (this.isPromoting) {
      systemStatus = "FAILOVER";
    } else if (this.master.node.status === NodeStatus.OFFLINE) {
      systemStatus = "ERROR";
    } else if ( this.master.node.status === NodeStatus.DEGRADED || this.slaves.some((s) => s.node.status === NodeStatus.OFFLINE || s.node.status === NodeStatus.DEGRADED)) {
      systemStatus = "DEGRADED";
    }

    return { status: systemStatus, isPromoting: this.isPromoting, master: this.master.node, slaves: this.slaves.map((s) => s.node) };
  }

  //POMOCNE METODE
  public isSystemPromoting(): boolean {
    return this.isPromoting;
  }

  private triggerAutomaticFailover(): void {
    if(this.isPromoting || this.slaves.length === 0) return;

    let candidateIdx = this.slaves.findIndex(s => s.node.status === NodeStatus.HEALTHY);
    if(candidateIdx === -1) candidateIdx = this.slaves.findIndex((s) => s.node.status === NodeStatus.DEGRADED);
    
    if(candidateIdx !== -1) {
      this.logger.warn("FAILOVER", `Automatic failover triggered. Selecting slave at index ${candidateIdx}`);
      void this.promoteSlaveToMaster(candidateIdx);
    } else {
      this.logger.error("FAILOVER", "Automatic failover failed: No available slaves are ONLINE.");
    }
  }

  public getNodes(): DbNode[] { return [this.master.node, ...this.slaves.map((s) => s.node)]; }
  public getSlaveRrIndex(): number { return this.slaveRrIndex; }
  public stop(): void { if (this.healthTimer) clearInterval(this.healthTimer); }
}
