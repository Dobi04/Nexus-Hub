import { HealthStatusDto } from '../../../../server/src/Domain/DTOs/health/HealthStatusDto';

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IHealthApiService
{
    getHealth(): Promise<ApiResponse<HealthStatusDto>>
}