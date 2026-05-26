import { DbManager } from "../../Database/connection/DbConnectionPool";
import { HealthStatusDto } from "../../Domain/DTOs/health/HealthStatusDto";
import { NodeStatusDto } from "../../Domain/DTOs/health/NodeStatusDto";
import { IHealthService } from "../../Domain/services/health/IHealthService";

export class HealthService implements IHealthService {
    public constructor (
        private readonly db: DbManager
    ) {}

    getDbStatus(): HealthStatusDto {
        const nodes = this.db.getNodes().map((n) => new NodeStatusDto(n.name, n.host, n.port, n.status, n.lastCheck, n.successfulWrites, n.failedWrites));
        return new HealthStatusDto(nodes, this.db.getSlaveRrIndex());
    }

    async runHealthCheck(): Promise<void> {
        await this.db.runHealthCheck();
    }

    async failover(slaveIndex: number): Promise<boolean> {
        return await this.db.promoteSlaveToMaster(slaveIndex);
    }
}