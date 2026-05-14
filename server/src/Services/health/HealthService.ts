import { DbManager } from "../../Database/connection/DbConnectionPool";
import { HealthStatusDto } from "../../Domain/DTOs/health/HealthStatusDto";
import { NodeStatusDto } from "../../Domain/DTOs/health/NodeStatusDto";
import { StatisticsDto } from "../../Domain/DTOs/statistics/StatisticsDto";
import { IHealthService } from "../../Domain/services/health/IHealthService";

export class HealthService implements IHealthService {
    public constructor (
        private readonly db: DbManager
    ) {}

    getDbStatus(): HealthStatusDto {
        const nodes = this.db.getNodes().map((n) => new NodeStatusDto(n.name, n.host, n.port, n.status, n.lastCheck, n.successfulWrites, n.failedWrites));
        return new HealthStatusDto(nodes, this.db.getSlaveRrIndex());
    }

    //DbManager interno vrsi SELECT 1 na svakom cvoru, zato f-ja izgleda ovako "jednostavno"
    async runHealthCheck(): Promise<void> {
        await this.db.runHealthCheck();
    }

}