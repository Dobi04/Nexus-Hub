import {ITaskAsigneeService} from "../../Domain/services/tasks/ITaskAsigneeService";
import {TaskAsigneeDto} from "../../Domain/DTOs/tasks/TaskAsigneeDto";
import {ITaskAsigneeRepository} from "../../Domain/repositories/tasks/ITaskAsigneeRepository";
import { TaskAsignee } from "../../Domain/models/TaskAsignee";
import { Result } from "../../Domain/types/Result";
import { ServiceError } from "../../Domain/enums/ServiseError";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { TaskRepository } from '../../Database/repositories/tasks/TaskRepository';
import { ITaskRepository } from "../../Domain/repositories/tasks/ITaskRepository";
import { IProjectRepository } from "../../Domain/repositories/projects/IProjectRepository";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { User } from "../../Domain/models/User";

export class TaskAsigneeService implements ITaskAsigneeService
{
    public constructor (
        private readonly asigneeRepo: ITaskAsigneeRepository,
        private readonly userRepo: IUserRepository,
        private readonly taskRepo: ITaskRepository,
        private readonly projectRepo: IProjectRepository,
        private readonly teamMembeRepo: ITeamMemberRepository
    ) {}

    async create(username: string, dto: TaskAsigneeDto): Promise<Result<TaskAsigneeDto>>
    {   
        const users = await this.userRepo.findByUsername(username);

        if(users.id<=0) return Result.err(ServiceError.FAILED_GET, "Failed to get user with that username!");

        const isMember = await this.checkMember(users, dto.taskId);
        if (isMember.isErr) return Result.err(isMember.getError() ?? ServiceError.FAILED_CREATE, isMember.getErrorMessage() || "User is not a part of the team that this task belong to!");

        const asignee = dto;
        asignee.userId = users.id;
        const created = await this.asigneeRepo.create(asignee);
        if (created.isErr) return Result.err(created.getError() ?? ServiceError.FAILED_CREATE, created.getErrorMessage() || "Failed to add task assignee!");
        const createdValue = created.getValue()!;

        const user = await this.userRepo.findById(createdValue.userId);
        if(user.id <= 0) return Result.err(ServiceError.FAILED_GET,"Failed to get user for assignee!");

        return Result.ok(new TaskAsigneeDto(createdValue.taskId, createdValue.userId, user.username, createdValue.assignedAt, createdValue.assignedBy));
    }

    async delete(taskId: number, userId: number): Promise<Result<boolean>>
    {
        const deleted = await this.asigneeRepo.delete(taskId, userId);
        if (deleted.isErr) return Result.err(deleted.getError() ?? ServiceError.FAILED_DELETE, deleted.getErrorMessage() || "Failed to remove task assignee!");
        return Result.ok(deleted.getValue()!);
    }

    async checkMember(users: User, task_id: number): Promise<Result<boolean>>
    {
        const task = await this.taskRepo.getById(task_id);
        if (task.isErr) return Result.err(task.getError() ?? ServiceError.FAILED_GET, task.getErrorMessage() || "Failed to get task for members check!");

        const project = await this.projectRepo.findById(task.getValue().projectId);
        if (project.isErr) return Result.err(project.getError() ?? ServiceError.FAILED_GET, project.getErrorMessage() || "Failed to get project for members check!");

        const members = await this.teamMembeRepo.findByTeamId(project.getValue().teamId);
        if (members.isErr) return Result.err(members.getError() ?? ServiceError.FAILED_GET, members.getErrorMessage() || "Failed to get project for members check!");

        if(!members.getValue().some(member=> member.userId == users.id)) 
            return Result.err(ServiceError.FAILED_CREATE, "User is not a part of a projects team and cannot be added as a assignee!");

        return Result.ok(true);
    }
}