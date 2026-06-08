import type { TeamDto } from '../../models/team/TeamType';
import type { MemberDto } from '../user/MemberType';

export type CreateTeamProps ={
    onClose: (success: boolean, createdTeam: [TeamDto,MemberDto[]]) => void;
}