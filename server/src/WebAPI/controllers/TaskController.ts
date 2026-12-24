import { TeamAccess, fromBody, fromParam } from "../../Middlewares/access/TeamAccess";
import {Request, Response, Router} from "express";
import {ITaskService} from "../../Domain/services/tasks/ITaskService";
import {ITaskAsigneeService} from "../../Domain/services/tasks/ITaskAsigneeService";
import { ITaskCommentService } from "../../Domain/services/tasks/ITaskCommentService";
import {authenticate} from "../../Middlewares/authentification/AuthMiddleware";
import {TaskPriority} from "../../Domain/enums/TaskPriority";
import { TaskStatus } from "../../Domain/enums/TaskStatus";
import { validateTask } from "../validators/auth/validateTask";
import { ServiceError } from "../../Domain/enums/ServiseError";
import { mapError } from "../helpers/ResponseErrorMapper";
import { TaskAsignee } from "../../Domain/models/TaskAsignee";
import { TaskAsigneeDto } from "../../Domain/DTOs/tasks/TaskAsigneeDto";

export class TaskController
{
    private readonly router = Router();
    
    public constructor (
        private readonly taskService: ITaskService,
        private readonly taskAsigneeService: ITaskAsigneeService,
        private readonly taskCommentService: ITaskCommentService,
        private readonly access: TeamAccess
    ) 
    {
        // tasks
        this.router.get("/tasks/project/:projectId", authenticate, this.access.project("view", fromParam("projectId")), this.getAll.bind(this));
        this.router.get("/tasks/:id", authenticate, this.access.task("view", fromParam("id")), this.getById.bind(this));
        this.router.post("/tasks", authenticate, this.access.project("member", fromBody("projectId")), this.create.bind(this));
        this.router.put("/tasks/:id", authenticate, this.access.task("member", fromParam("id")), this.update.bind(this));
        this.router.patch("/tasks/:id/status", authenticate, this.access.task("member", fromParam("id")), this.updateStatus.bind(this));
        this.router.delete("/tasks/:id", authenticate, this.access.task("member", fromParam("id")), this.delete.bind(this));

        // asignees
        this.router.post("/tasks/:id/assignees", authenticate, this.access.task("member", fromParam("id")), this.assign.bind(this));
        this.router.delete("/tasks/:id/assignees/:userId", authenticate, this.access.task("member", fromParam("id")), this.deleteAssignment.bind(this));

        // comments
        this.router.post("/tasks/:id/comments", authenticate, this.access.task("member", fromParam("id")), this.createComment.bind(this));
        this.router.delete("/tasks/:id/comments/:commentId", authenticate, this.access.task("member", fromParam("id")), this.deleteComment.bind(this));
    }

    // tasks

    private async getAll(req: Request, res: Response): Promise<void>
    {
        try
        {
            const projectId = parseInt(req.params.projectId as string);
            if (isNaN(projectId)) 
            { 
                res.status(400).json({ success: false, message: "Invalid project id" }); 
                return; 
            }

            const result = await this.taskService.getAll(projectId);
            if(result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
                return;
            }
            
            res.status(200).json({ success: true, data: result.getValue()! });
        }
        catch (err)
        {
            console.error("Get all tasks error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getById(req: Request, res: Response): Promise<void>
    {
        try
        {
            const id = parseInt(req.params.id as string);
            if (isNaN(id)) 
            { 
                res.status(400).json({ success: false, message: "Invalid id" }); 
                return; 
            }

            const result = await this.taskService.getById(id);
            if(result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
                return;
            }

            res.status(200).json({ success: true, data: result.getValue()! });
        } 
        catch (err)        
        {
            console.error("Get task by id error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async create(req: Request, res: Response): Promise<void>
    {
        try
        {
            const dto = req.body;

            const validation = validateTask(dto.title, dto.priority, dto.estimatedHours, dto.deadline);
            if (!validation.valid) 
            {
                res.status(400).json({ success: false, message: validation.message });
                return;
            }

            dto.creatorId = req.user!.id;
            const result = await this.taskService.create(dto);
            if(result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
            }
            
            res.status(201).json({ success: true, message: "Task created", data: result.getValue()! });
        } 
        catch (err) 
        {
            console.error("Create task error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async update(req: Request, res: Response): Promise<void>
    {
        try        
        {
            const id = parseInt(req.params.id as string);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const dto = req.body;

            const validation = validateTask(dto.title, dto.priority, dto.estimatedHours, dto.deadline);
            if (!validation.valid) 
            {
                res.status(400).json({ success: false, message: validation.message });
                return;
            }
            
            const result = await this.taskService.update(id, dto.title, dto.description, dto.priority, dto.deadline);
            if(result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
            }
            
            res.status(201).json({ success: true, message: "Task updated", data: result.getValue()! });
        }
        catch (err)
        {
            console.error("Update task error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async updateStatus(req: Request, res: Response): Promise<void>
    {
        try        
        {
            const id = parseInt(req.params.id as string);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const status = req.body.status;

            if (!Object.values(TaskStatus).includes(status))
            {
                res.status(400).json({ success: false, message: "Invalid task status" });
                return;
            }
            
            const result = await this.taskService.updateStatus(id, status);
            if(result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
            }
            
            res.status(201).json({ success: true, message: "Task status updated", data: result.getValue()! });
        }
        catch (err)
        {
            console.error("Update task status error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async delete(req: Request, res: Response): Promise<void>
    {
        try
        {
            const id = parseInt(req.params.id as string);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }     

            const result = await this.taskService.delete(id);
            if (result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
            }

            res.status(200).json({ success: true, message: "Task deleted" });
        }
       catch (err)
        {
            console.error("Delete task error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    // asignees

    private async assign(req: Request, res: Response): Promise<void>
    {
        try
        {   
            const taskId = parseInt(req.params.id as string);
            if (isNaN(taskId)) { res.status(400).json({ success: false, message: "Invalid task id" }); return; }

            const body = req.body;

            const dto: TaskAsigneeDto = {taskId: taskId, username: "", assignedAt: new Date(), assignedBy: req.user!.id, userId: -1};

            const result = await this.taskAsigneeService.create(body.username,dto);
            if (result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
            }

            res.status(201).json({ success: true, message: "User assigned to task", data: result.getValue()! });
        }
        catch (err)
        {
            console.error("Create asignee error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async deleteAssignment(req: Request, res: Response): Promise<void>
    {
        try
        {
            const taskId = parseInt(req.params.id as string);
            const userId = parseInt(req.params.userId as string);

            if (isNaN(taskId) || isNaN(userId)) { res.status(400).json({ success: false, message: "Invalid task or user id" }); return; }

            const result = await this.taskAsigneeService.delete(taskId, userId);
            if (result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
            }

            res.status(200).json({ success: true, message: "User unassigned from task" });
        }
        catch (err)
        {
            console.error("Delete asignee error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    // comments

    private async createComment(req: Request, res: Response): Promise<void>
    {
        try
        {
            const taskId = parseInt(req.params.id as string);
            if (isNaN(taskId)) { res.status(400).json({ success: false, message: "Invalid task id" }); return; }

            const dto = req.body;
            dto.taskId = taskId;
            dto.userId = req.user!.id;

            const created = await this.taskCommentService.create(dto);
            if (created.isErr) 
            {
                res.status(mapError(created.getError()!)).json({ success: false, message: created.getErrorMessage() });
            }
            res.status(201).json({ success: true, message: "Comment created", data: created.getValue() });
        }
        catch (err)
        {
            console.error("Create comment error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async deleteComment(req: Request, res: Response): Promise<void>
    {
        try
        {
            const taskId = parseInt(req.params.id as string);
            const commentId = parseInt(req.params.commentId as string);
            const userId = req.user!.id;

            if (isNaN(taskId) || isNaN(commentId)) { res.status(400).json({ success: false, message: "Invalid task or comment id" }); return; }

            const result = await this.taskCommentService.delete(taskId, commentId, userId);
            if (result.isErr) 
            { 
                res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
            }
            res.status(200).json({ success: true, message: "Comment deleted" });
        }
        catch (err)
        {
            console.error("Delete comment error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router { return this.router; }
}