import { HealthStatusDto } from "../../DTOs/health/HealthStatusDto";

export interface IHealthService {
  getDbStatus(): HealthStatusDto;
  runHealthCheck(): Promise<void>;
  failover(slaveIndex: number): Promise<boolean>;
}