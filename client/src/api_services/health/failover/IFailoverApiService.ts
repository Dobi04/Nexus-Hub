import type { ApiResponse } from "../../../models/responses/ApiResponse";

export interface IFailoverApiService {
    failover(slaveIndex: number): Promise<ApiResponse<void>>
}