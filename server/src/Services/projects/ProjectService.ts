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
import { IAuditService } from "../../Domain/services/audits/IAuditService";

export class ProjectService implements IProjectService {
  public constructor(
    private readonly projectRepo: IProjectRepository,
    private readonly teamMemberRepo: ITeamMemberRepository,
    private readonly taskRepo: ITaskRepository,
    private readonly projectTagRepo: IProjectTagRepository,
    private readonly projectWatcherRepo: IProjectWatcherRepository,
    private readonly auditService: IAuditService
  ) {}

  private toDto(p: Project): ProjectDto {
    return new ProjectDto(p.id, p.teamId, p.name, p.description, p.deadline, p.status, p.priority);
  }

  async getByTeamId(teamId: number): Promise<Result<ProjectDto[] | "DB_ERROR">>{
    const projects = await this.projectRepo.findByTeamId(teamId);
    if(!projects.success) return projects;

    return { success: true, value: projects.value.map((p) => this.toDto(p)) };
  }

  async getById(id: number): Promise<Result<[ProjectDto, TaskDto[], TagDto[], ProjectWatcherDto[]], "DB_ERROR" | "NOT_FOUND">> {
    const project = await this.projectRepo.findById(id);
    
    if(!project.success) return project;
    const projectDto = new ProjectDto(project.value.id, project.value.teamId, project.value.name, project.value.description, project.value.deadline, project.value.status, project.value.priority);
    
    const tasks = await this.taskRepo.getAll(id);
    const taskDtos = tasks.map((t) => new TaskDto(t.id, t.creatorId, t.projectId, t.title, t.description, t.priority, t.deadline, t.status, t.estimatedHours));
    
    const tags = await this.projectTagRepo.findByProjectId(id);
    if(!tags.success) return tags;
    const tagDtos = tags.value.map((t) => new TagDto(t.tagId, t.name));

    const watchers = await this.projectWatcherRepo.findByProjectId(id);
    if(!watchers.success) return watchers;
    const watcherDtos = watchers.value.map((w) => new ProjectWatcherDto(w.projectId, w.userId, w.username));

    return { success: true, value: [projectDto, taskDtos, tagDtos, watcherDtos]};
  }

  async getAllProjects(): Promise<Result<ProjectDto[] | "DB_ERROR">> 
  {
    const projects = await this.projectRepo.findAllProjects();
    if(!projects.success) return projects;

    return { success: true, value: projects.value.map((p) => this.toDto(p)) };
  }

  async createProject(dto: CreateProjectDto): Promise<Result<ProjectDto, "FAILOVER" | "DB_ERROR">> {
    const project = new Project(0, dto.teamId, dto.name, dto.description, dto.deadline, dto.status, dto.priority);

    const created = await this.projectRepo.create(project);
    if (!created.success) return created;

    await this.auditService.log({ 
      userId: null,
      action: "PROJECT_CREATE",
      entity: project.name,
      entityId: created.value.id,
      ipAddress: ''                  
     });

    return {success: true, value: this.toDto(created.value)};
  }

  async update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED" | "FORBIDDEN" | "NOT_FOUND">> {
    const members = await this.teamMemberRepo.findByTeamId(fields.teamId!);
    if(!members.success) return members;

    const isOwner = members.value.some((m) => m.role === TeamMemberRole.OWNER && m.userId === userId);
    if(!isOwner) return {success: false, error: "FORBIDDEN"};

    const project = await this.projectRepo.findById(id);
    if(!project.success) return project;

    const updated = await this.projectRepo.update(id, fields);
    if(updated.success) {
      await this.auditService.log({ 
      userId: null,
      action: "PROJECT_UPDATE",
      entity: project.value.name,
      entityId: project.value.id,
      ipAddress: ''                  
      });
      return { success: updated.success, value: updated.value };
    }

    return { success: false, error: "NOTHING_CHANGED"};
  }

  async delete(id: number, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED" | "FORBIDDEN" | "NOT_FOUND">> {
    const project = await this.projectRepo.findById(id);
    if(!project.success) return project;
    
    const result = await this.teamMemberRepo.findByTeamId(project.value.teamId!);
    if(!result.success) return result;
    
    const members: TeamMember[] = result.value;
    const isOwner = members.some((m) => m.role === TeamMemberRole.OWNER && m.userId === userId);
    if(!isOwner) return {success: false, error: "FORBIDDEN"};

    const deleted = await this.projectRepo.delete(id);

    if(deleted.success) {
      await this.auditService.log({ 
      userId: null,
      action: "PROJECT_UPDATE",
      entity: project.value.name,
      entityId: project.value.id,
      ipAddress: ''                  
      });
      return { success: deleted.success, value: deleted.value };
    }

    return deleted;
  }
}
