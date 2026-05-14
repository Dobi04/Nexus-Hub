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

  async getByTeamId(teamId: number): Promise<ProjectDto[]>{
    const projects = await this.projectRepo.findByTeamId(teamId);
    return projects.map((p) => this.toDto(p));
  }

  async getById(id: number): Promise<[ProjectDto, TaskDto[], TagDto[], ProjectWatcherDto[]]> {
    const project = await this.projectRepo.findById(id);
    if(project.id === 0) return [new ProjectDto(), [], [], []];
    const projectDto = new ProjectDto(project.id, project.teamId, project.name, project.description, project.deadline, project.status, project.priority);
    
    const tasks = await this.taskRepo.getAll(id);
    const taskDtos = tasks.map((t) => new TaskDto(t.id, t.creatorId, t.projectId, t.title, t.description, t.priority, t.deadline, t.status, t.estimatedHours));
    
    const tags = await this.projectTagRepo.findByProjectId(id);
    const tagDtos = tags.map((t) => new TagDto(t.tagId, t.name));

    const watchers = await this.projectWatcherRepo.findByProjectId(id);
    const watcherDtos = watchers.map((w) => new ProjectWatcherDto(w.projectId, w.userId, w.username));

    return [projectDto, taskDtos, tagDtos, watcherDtos];
  }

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

    const project = await this.projectRepo.findById(id);
    if(project.id === 0) return false;

    return this.projectRepo.update(id, fields);
  }

  async delete(id: number): Promise<boolean> {
    const project = await this.projectRepo.findById(id);
    if(project.id === 0) return false;
    return this.projectRepo.delete(id);
  }
}
