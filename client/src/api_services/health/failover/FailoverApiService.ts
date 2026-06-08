import { api, err } from "../../../api_client/apiClientWrap";
import type { ApiResponse } from "../../../models/responses/ApiResponse";
import type { IFailoverApiService } from "./IFailoverApiService";


const BASE = "health";

export const failoverApi: IFailoverApiService = {
    async failover(slaveIndex: number): Promise<ApiResponse<void>>{
        return api.post<ApiResponse<void>>(`${BASE}/failover`, {slaveIndex})
        .then(r => r.data).catch(e => err(e, "Failed to pormote slave to master"));
    }
}