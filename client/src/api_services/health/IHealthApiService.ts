import { HealthStatusDto } from '../../../../server/src/Domain/DTOs/health/HealthStatusDto';
import type { ApiResponse } from "../../models/responses/ApiResponse";

export interface IHealthApiService
{
    getHealth(): Promise<ApiResponse<HealthStatusDto>>
    failover(slaveIndex: number): Promise<ApiResponse<void>>
}