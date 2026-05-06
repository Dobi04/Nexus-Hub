import axios from "axios";
import type { ITeamApiService, ApiResponse } from "./ITeamAPIService";
import type { TeamDto } from "../../models/team/TeamType";
import { readItem } from "../../helpers/local_storage";

const BASE = import.meta.env.VITE_API_URL + "teams";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const teamApi: ITeamApiService = {
  async getAll() {
    const teams: TeamDto[] = [
        { id: 1, name: "Red Team" },
        { id: 2, name: "Blue Team" },
        { id: 3, name: "Green Team" },
        { id: 4, name: "Purple Team" },
        { id: 5, name: "Yellow Team" }
    ];

    const response: ApiResponse<TeamDto[]> = {
        success: true,
        message: "Teams loaded successfully",
        data: teams
    };
        return response;
/*
    //kada se osposobe servisi
      return axios.get<ApiResponse<TeamDto[]>>(BASE, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to load users"));
      */
  },
  async getById(id) {
    return axios.get<ApiResponse<TeamDto>>(`${BASE}/${id}`, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to load user"));
  },
  async createTeam(name) {
    return axios.post<ApiResponse<void>>(`${BASE}`, { name })
      .then(r => r.data).catch(e => err(e, "Failed to create team"));
  },
};
