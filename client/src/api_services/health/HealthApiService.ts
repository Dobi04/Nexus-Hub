import type { HealthStatusDto } from "../../../../server/src/Domain/DTOs/health/HealthStatusDto";
import { api, err } from "../../api_client/apiClientWrap";
import type { IHealthApiService } from "./IHealthApiService";
import type { ApiResponse } from '../../models/responses/ApiResponse';

const BASE = "health";

export const healthApi: IHealthApiService = {
    async getHealth(): Promise<ApiResponse<HealthStatusDto>>{
        return api.get<ApiResponse<HealthStatusDto>>(`${BASE}/db`)
        .then(r => r.data).catch(e => err(e, "Failed to load health status"));
    },

    async failover(slaveIndex: number): Promise<ApiResponse<void>>{
        return api.post<ApiResponse<void>>(`${BASE}/failover`, {slaveIndex})
        .then(r => r.data).catch(e => err(e, "Failed to pormote slave to master"));
    }
}