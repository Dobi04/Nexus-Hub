import { IProjectService } from "../../Domain/services/project/IProjectService";
import { ProjectDto } from "../../Domain/DTOs/projects/ProjectDto";
import { CreateProjectDto } from "../../Domain/DTOs/projects/CreateProjectDto";
import { Project } from "../../Domain/models/Project";
import { IProjectRepository } from "../../Domain/repositories/projects/IProjectRepository";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TaskDto } from "../../Domain/DTOs/tasks/TaskDto";
import { TagDto } from "../../Domain/DTOs/tags/TagDto";
import { ProjectWatcherDto } from "../../Domain/DTOs/projects/ProjectWatchersDto";
import { ITaskRepository } from "../../Domain/repositories/tasks/ITaskRepository";
import { IProjectTagRepository } from "../../Domain/repositories/projects/IProjectTagRepository";
import { IProjectWatcherRepository } from "../../Domain/repositories/projects/IProjectWatcherRepository";
import { Result } from "../../Domain/types/Result";
import { TeamMember } from "../../Domain/models/TeamMember";

export class ProjectService implements IProjectService {
  public constructor(
    private readonly projectRepo: IProjectRepository,
    private readonly teamMemberRepo: ITeamMemberRepository,
    private readonly taskRepo: ITaskRepository,
    private readonly projectTagRepo: IProjectTagRepository,
    private readonly projectWatcherRepo: IProjectWatcherRepository
  ) {}

  private toDto(p: Project): ProjectDto {
    return new ProjectDto(p.id, p.teamId, p.name, p.description, p.deadline, p.status, p.priority);
  }

  async getByTeamId(teamId: number): Promise<Result<ProjectDto[] | "DB_ERROR">>{
    const projects = await this.projectRepo.findByTeamId(teamId);
    if(!projects.success) return { success: projects.success, error: projects.error };

    return { success: true, value: projects.value.map((p) => this.toDto(p)) };
  }

  async getById(id: number): Promise<Result<[ProjectDto, TaskDto[], TagDto[], ProjectWatcherDto[]], "DB_ERROR" | "NOT_FOUND">> {
    const project = await this.projectRepo.findById(id);
    
    if(!project.success) return { success: false, error: project.error };
    const projectDto = new ProjectDto(project.value.id, project.value.teamId, project.value.name, project.value.description, project.value.deadline, project.value.status, project.value.priority);
    
    const tasks = await this.taskRepo.getAll(id);
    const taskDtos = tasks.map((t) => new TaskDto(t.id, t.creatorId, t.projectId, t.title, t.description, t.priority, t.deadline, t.status, t.estimatedHours));
    
    const tags = await this.projectTagRepo.findByProjectId(id);
    if(!tags.success) return { success: tags.success, error: tags.error };
    const tagDtos = tags.value.map((t) => new TagDto(t.tagId, t.name));

    const watchers = await this.projectWatcherRepo.findByProjectId(id);
    if(!watchers.success) return { success: watchers.success, error: watchers.error };
    const watcherDtos = watchers.value.map((w) => new ProjectWatcherDto(w.projectId, w.userId, w.username));

    return { success: true, value: [projectDto, taskDtos, tagDtos, watcherDtos]};
  }

  async createProject(dto: CreateProjectDto): Promise<Result<ProjectDto, "FAILOVER" | "DB_ERROR">> {
    const project = new Project(0, dto.teamId, dto.name, dto.description, dto.deadline, dto.status, dto.priority);

    const created = await this.projectRepo.create(project);
    if (!created.success) return created;

    return {success: true, value: this.toDto(created.value)};
  }

  async update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED" | "FORBIDDEN" | "NOT_FOUND">> {
    const members = await this.teamMemberRepo.findByTeamId(fields.teamId!);
    if(!members.success) return { success: false, error: members.error };

    const isOwner = members.value.some((m) => m.role === TeamMemberRole.OWNER && m.userId === userId);
    if(!isOwner) return {success: false, error: "FORBIDDEN"};

    const project = await this.projectRepo.findById(id);
    if(!project.success) return {success: false, error: "NOT_FOUND"};

    return this.projectRepo.update(id, fields);
  }

  async delete(id: number, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED" | "FORBIDDEN" | "NOT_FOUND">> {
    const project = await this.projectRepo.findById(id);
    if(!project.success) return {success: false, error: "NOT_FOUND"};
    
    const result = await this.teamMemberRepo.findByTeamId(project.value.teamId!);
    if(!result.success) return { success: false, error: result.error };
    
    const members: TeamMember[] = result.value;
    const isOwner = members.some((m) => m.role === TeamMemberRole.OWNER && m.userId === userId);
    if(!isOwner) return {success: false, error: "FORBIDDEN"};

    return this.projectRepo.delete(id);
  }
}
