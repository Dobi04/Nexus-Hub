//Ovo ce se prosiriti kad se setim jos necega
export class StatisticsDto {
  constructor(
    public totalTeams: number = 0,
    public totalProjects: number = 0,
    public totalTags: number = 0,
    public totalTasks: number = 0,
    public totalUsers: number    = 0
  ) {}
}
