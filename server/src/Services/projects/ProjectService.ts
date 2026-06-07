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
import { ServiceError } from "../../Domain/enums/ServiseError";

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

  async getByTeamId(teamId: number): Promise<Result<ProjectDto[]>>{
    const projects = await this.projectRepo.findByTeamId(teamId);
    if(projects.isErr) 
      return Result.err((projects.getError() ?? ServiceError.FAILED_GET),projects.getErrorMessage() || "Failed to get team with specified id!");

    return Result.ok(projects.getValue()!.map((p) => this.toDto(p)));
  }

  async getAllProjects(): Promise<Result<ProjectDto[]>> {
      const project = await this.projectRepo.findAllProjects();
      if(project.isErr)
        return Result.err(project.getError() ?? new Error("FIND_ALL_PROJECTS_ERROR"));
      return Result.ok(project.getValue()!.map((p) => this.toDto(p)));
  }

  async getById(id: number): Promise<Result<[ProjectDto, TaskDto[], TagDto[], ProjectWatcherDto[]]>> {
    const project = await this.projectRepo.findById(id);
    
    if(project.isErr) 
      return Result.err(project.getError() ?? new Error("FIND_PROJECT_DATABASE_ERROR"));

    const projectValue = project.getValue()!;
    const projectDto = new ProjectDto(project.getValue()!.id, projectValue.teamId, projectValue.name, projectValue.description, projectValue.deadline, projectValue.status, projectValue.priority);
    
    const tasks = await this.taskRepo.getAll(id);
    if(tasks.isErr) 
      return Result.err(tasks.getError() ?? ServiceError.FAILED_GET, tasks.getErrorMessage() || "Failed to get project tasks");
    const taskDtos = tasks.getValue()!.map((t) => new TaskDto(t.id, t.creatorId, t.projectId, t.title, t.description, t.priority, t.deadline, t.status, t.estimatedHours));
    
    const tags = await this.projectTagRepo.findByProjectId(id);
    if(tags.isErr) 
      return Result.err(tags.getError() ?? ServiceError.FAILED_GET, tags.getErrorMessage() || "Failed to get project tags!");

    const tagDtos = tags.getValue()!.map((t) => new TagDto(t.tagId, t.name));

    const watchers = await this.projectWatcherRepo.findByProjectId(id);
    if(watchers.isErr) 
      return Result.err(watchers.getError() ?? ServiceError.FAILED_GET, watchers.getErrorMessage() || "Failed to get project watchers!");
    const watcherDtos = watchers.getValue()!.map((w) => new ProjectWatcherDto(w.projectId, w.userId, w.username));

    return Result.ok([projectDto, taskDtos, tagDtos, watcherDtos]);
  }

  async createProject(dto: CreateProjectDto, userId: number): Promise<Result<ProjectDto>> {
    const members = await this.teamMemberRepo.findByTeamId(dto.teamId!);
    if(members.isErr) 
      return Result.err(members.getError() ?? ServiceError.FAILED_UPDATE, members.getErrorMessage() || "Failed to get project members!");

    const isOwner = members.getValue()!.some((m) => m.role === TeamMemberRole.OWNER && m.userId === userId);
    if(!isOwner) 
      return Result.err(ServiceError.ACCESS_DENIED, "You lack authority to change this project!");

    const project = new Project(0, dto.teamId, dto.name, dto.description, dto.deadline, dto.status, dto.priority);

    const created = await this.projectRepo.create(project);
    if (created.isErr) 
      return Result.err(created.getError() ?? ServiceError.FAILED_CREATE, created.getErrorMessage() || "Failed to create project!");

    await this.auditService.log({ 
      userId: userId,
      action: "PROJECT_CREATE",
      entity: project.name,
      entityId: created.getValue()!.id,
      ipAddress: ''                  
     });

    return Result.ok(this.toDto(created.getValue()!));
  }

  async update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<Result<boolean>> {
    const members = await this.teamMemberRepo.findByTeamId(fields.teamId!);
    if(members.isErr) 
      return Result.err(members.getError() ?? ServiceError.FAILED_UPDATE, members.getErrorMessage() || "Failed to get project members!");

    console.log(members);
    const isOwner = members.getValue()!.some((m) => m.role === TeamMemberRole.OWNER && m.userId === userId);
    if(!isOwner) 
      return Result.err(ServiceError.ACCESS_DENIED, "You lack authority to change this project!");

    const project = await this.projectRepo.findById(id);
    if(project.isErr) 
      return Result.err(project.getError() ?? ServiceError.FAILED_UPDATE, project.getErrorMessage()||"Failed to get project to update!");

    const updated = await this.projectRepo.update(id, fields);
    if(updated.isOk) {
      await this.auditService.log({ 
      userId: userId,
      action: "PROJECT_UPDATE",
      entity: project.getValue()!.name,
      entityId: project.getValue()!.id,
      ipAddress: ''                  
      });
      return Result.ok(updated.getValue()!);
    }

    return Result.err(updated.getError(), updated.getErrorMessage());
  }

  async delete(id: number, userId: number): Promise<Result<boolean>> {
    const project = await this.projectRepo.findById(id);
    if(project.isErr) 
      return Result.err(project.getError() ?? ServiceError.FAILED_GET, project.getErrorMessage() || "Failed to find project to delete!");
    
    const result = await this.teamMemberRepo.findByTeamId(project.getValue()!.teamId!);
    if(result.isErr) 
      return Result.err(result.getError() ?? ServiceError.FAILED_DELETE, result.getErrorMessage() || "Failed to delete project!");
    
    const members: TeamMember[] = result.getValue()!;
    const isOwner = members.some((m) => m.role === TeamMemberRole.OWNER && m.userId === userId);
    if(!isOwner) 
      return Result.err(ServiceError.ACCESS_DENIED, "You lack authority to delete this project!");

    const deleted = await this.projectRepo.delete(id);

    if(deleted.isErr) {
      await this.auditService.log({ 
      userId: userId,
      action: "PROJECT_UPDATE",
      entity: project.getValue()!.name,
      entityId: project.getValue()!.id,
      ipAddress: ''                  
      });
      return Result.ok(true);
    }

    return deleted;
  }
}
