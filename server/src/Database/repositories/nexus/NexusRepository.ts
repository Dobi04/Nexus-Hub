// TODO: Replace Nexus, NexusDto, CreateNexusDto with your domain types
// TODO: Replace table name "entities" with your actual table name
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { INexusRepository } from "../../../Domain/repositories/nexus/INexusRepository";
import { Nexus } from "../../../Domain/models/Nexus";
import { NexusDto } from "../../../Domain/DTOs/nexus/NexusDto";
import { CreateNexusDto } from "../../../Domain/DTOs/nexus/CreateNexusDto";
import { NexusStatus } from "../../../Domain/enums/NexusStatus";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class NexusRepository implements INexusRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): NexusDto {
    return new NexusDto(r.id, r.userId, r.status as NexusStatus, new Date(r.createdAt));
  }

  async findById(id: number): Promise<NexusDto | null> {
    const res = await this.db.getReadConnection();
    if (!res) return null;
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM entities WHERE id = ?`, [id]);
      return rows.length > 0 ? this.map(rows[0]) : null;
    } catch (err) {
      this.logger.error("NexusRepository", "findById failed", err);
      return null;
    } finally { res.conn.release(); }
  }

  async findAll(page = 1, limit = 20): Promise<NexusDto[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];
    const offset = (page - 1) * limit;
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM entities ORDER BY id DESC LIMIT ? OFFSET ?`, [limit, offset]
      );
      return rows.map((r) => this.map(r));
    } catch (err) {
      this.logger.error("NexusRepository", "findAll failed", err);
      return [];
    } finally { res.conn.release(); }
  }

  async findByUserId(userId: number): Promise<NexusDto[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM entities WHERE userId = ? ORDER BY id DESC`, [userId]
      );
      return rows.map((r) => this.map(r));
    } catch (err) {
      this.logger.error("NexusRepository", "findByUserId failed", err);
      return [];
    } finally { res.conn.release(); }
  }

  async create(dto: CreateNexusDto): Promise<Nexus> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Nexus();
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO entities (userId) VALUES (?)`,
        [dto.userId]
      );
      if (result.insertId === 0) return new Nexus();
      return new Nexus(result.insertId, dto.userId);
    } catch (err) {
      this.logger.error("NexusRepository", "create failed", err);
      return new Nexus();
    } finally { res.conn.release(); }
  }

  async update(id: number, fields: Partial<Nexus>): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const entries = Object.entries(fields).filter(([, v]) => v !== undefined);
      if (entries.length === 0) return false;
      const setClause = entries.map(([k]) => `${k} = ?`).join(", ");
      const values = entries.map(([, v]) => v);
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE entities SET ${setClause} WHERE id = ?`, [...values, id]
      );
      return result.affectedRows > 0;
    } catch (err) {
      this.logger.error("NexusRepository", "update failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async delete(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM entities WHERE id = ?`, [id]
      );
      return result.affectedRows > 0;
    } catch (err) {
      this.logger.error("NexusRepository", "delete failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}
