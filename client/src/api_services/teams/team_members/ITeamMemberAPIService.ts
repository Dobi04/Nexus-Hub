import { MemberRole } from "../../../models/member/MemberRole";
import type { MemberDto } from "../../../models/user/MemberType"; 
import type { ApiResponse } from "../../../models/responses/ApiResponse";

export interface ITeamMemberApiService {
  addTeamMember(username: string, idTeam: number): Promise<ApiResponse<MemberDto>>;
  changeMemberRole(idUser: number, idTeam: number, role: MemberRole): Promise<ApiResponse<void>>;
  deleteMember(idUser: number, idTeam: number): Promise<ApiResponse<void>>;
}
