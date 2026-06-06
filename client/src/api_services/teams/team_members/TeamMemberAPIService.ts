import { api, err } from "../../../api_client/apiClientWrap";
import type { MemberDto } from "../../../models/user/MemberType";
import type { ApiResponse } from "../../../models/responses/ApiResponse";
import type { ITeamMemberApiService } from "./ITeamMemberAPIService";

const BASE = import.meta.env.VITE_API_URL + "teams";

export const teamMemberApi: ITeamMemberApiService = {
  async addTeamMember(username, idTeam) {
    return api.post<ApiResponse<MemberDto>>(`${BASE}/${idTeam}/members`, {username})
      .then(r => r.data).catch(e => err(e, "Failed to add team member"+`${BASE}/${idTeam}/members`));
  },
  async changeMemberRole(idUser, idTeam, role) {
    return api.patch<ApiResponse<void>>(`${BASE}/${idTeam}/members/${idUser}/role`, {role: role})
      .then(r => r.data).catch(e => err(e, "Failed to change role of team member "+e));
  },
  async deleteMember(idUser, idTeam) {
    return api.delete<ApiResponse<void>>(`${BASE}/${idTeam}/members/${idUser}`)
      .then(r => r.data).catch(e => err(e, "Failed to remove team member"));
  },
};
