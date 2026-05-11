import { IProjectService } from "../../Domain/services/project/IProjectService";
import { ProjectDto } from "../../Domain/DTOs/projects/ProjectDto";
import { CreateProjectDto } from "../../Domain/DTOs/projects/CreateProjectDto";
import { Project } from "../../Domain/models/Project";
import { IProjectRepository } from "../../Domain/repositories/projects/IProjectRepository";
import { ITeamMemberRepository } from "../../Domain/repositories/teammembers/ITeamMemberRepository";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";

export class ProjectService implements IProjectService {
  public constructor(
    private readonly projectRepo: IProjectRepository,
    private readonly teamMemberRepo: ITeamMemberRepository
  ) {}

  private toDto(p: Project): ProjectDto {
    return new ProjectDto(p.id, p.teamId, p.name, p.description, p.deadline, p.status, p.priority);
  }

  async getByTeamId(teamId: number): Promise<ProjectDto[]>{
    const projects = await this.projectRepo.findByTeamId(teamId);
    return projects.map((p) => this.toDto(p));
  }

  //NEDOVRSENO!!!! <- fale tagovi i taskovi
  /*async getById(id: number): Promise<ProjectDto | null> {
    return this.projectRepo.findById(id);
  }*/

  async createProject(dto: CreateProjectDto): Promise<ProjectDto> {
    const project = new Project(0, dto.teamId, dto.name, dto.description, dto.deadline, dto.status, dto.priority);
    const created = await this.projectRepo.create(project);
    if (created.id === 0) return new ProjectDto();
    return this.toDto(created);
  }

  async update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<boolean> {
     const members = await this.teamMemberRepo.findByTeamId(fields.teamId!);
     const isOwner = members.some((m) => m.role === TeamMemberRole.OWNER && m.userId === userId);
     if(!isOwner) return false;
     return this.projectRepo.update(id, fields);
  }

  async delete(id: number): Promise<boolean> {
    return this.projectRepo.delete(id);
  }
}
