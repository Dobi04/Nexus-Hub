import type { TeamDto } from '../../models/team/TeamType';
import type { UserDto } from '../../models/user/UserTypes';

export type CreateTeamProps ={
    onClose: (success: boolean, createdTeam: [TeamDto,UserDto[]]) => void;
}