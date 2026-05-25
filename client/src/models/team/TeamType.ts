export type TeamDto = {
  id: number;
  name: string;
  description: string;
  image: string;
};
export function createTeamDto(data: Partial<TeamDto> = {}): TeamDto {
  return {
    id: 0,
    name: "",
    description: "",
    image: "",
    ...data
  };
}