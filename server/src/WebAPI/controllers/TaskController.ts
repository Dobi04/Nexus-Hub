import {Request, Response, Router} from "express";
import {ITaskService} from "../../Domain/services/tasks/ITaskService";
import {ITaskAsigneeService} from "../../Domain/services/tasks/ITaskAsigneeService";
import { ITaskCommentService } from "../../Domain/services/tasks/ITaskCommentService";
import {authenticate} from "../../Middlewares/authentification/AuthMiddleware";
import {TaskPriority} from "../../Domain/enums/TaskPriority";
import { TaskStatus } from "../../Domain/enums/TaskStatus";
import { validateLogin } from "../validators/auth/validateTask";

export class TaskController
{
    private readonly router = Router();
    
    public constructor (
        private readonly taskService: ITaskService,
        private readonly taskAsigneeService: ITaskAsigneeService,
        private readonly taskCommentService: ITaskCommentService
    ) 
    {
        // tasks
        this.router.get("/tasks/project/:projectId", authenticate, this.getAll.bind(this));
        this.router.get("/tasks/:id", authenticate, this.getById.bind(this));
        this.router.post("/tasks", authenticate, this.create.bind(this));
        this.router.put("/tasks/:id", authenticate, this.update.bind(this));
        this.router.patch("/tasks/:id/status", authenticate, this.updateStatus.bind(this));
        this.router.delete("/tasks/:id", authenticate, this.delete.bind(this));

        // asignees
        this.router.post("/tasks/:id/asignees", authenticate, this.assign.bind(this));
        this.router.delete("/tasks/:id/asignees/:userId", authenticate, this.deleteAssignment.bind(this));

        // comments
        this.router.post("/tasks/:id/comments", authenticate, this.createComment.bind(this));
        this.router.delete("/tasks/:id/comments/:commentId", authenticate, this.deleteComment.bind(this));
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
                res.status(400).json({success: false, message: "Failed to get tasks by project id"}); 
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
                res.status(400).json({success: false, message: "Failed to get task by id"}); 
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

            const validation = validateLogin(dto.title, dto.priority, dto.estimatedHours, dto.deadline);
            if (!validation.valid) 
            {
                res.status(400).json({ success: false, message: validation.message });
                return;
            }

            const result = await this.taskService.create(dto);
            if(result.isErr) 
            { 
                switch (result.getError()!.message) 
                {
                    case "FAILOVER":
                    res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
                    return;
                    case "DB_ERROR":
                    res.status(400).json({ success: false, message: "Task creation failed" });
                    return;
                    default:
                    res.status(500).json({ success: false, message: "Internal server error" });
                    return;
                } 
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
            const result = await this.taskService.create(dto);
            if(result.isErr) 
            { 
                switch (result.getError()!.message) 
                {
                case "FAILOVER":
                    res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
                    return;
                case "DB_ERROR":
                    res.status(400).json({ success: false, message: "Failed to update task" });
                    return;
                case "NOTHING_CHANGED":
                    res.status(200).json({ success: true, message: "No fields were changed" });
                    return;
                case "FORBIDDEN":
                    res.status(403).json({ success: false, message: "You do not have permission to update this task" });
                    return;
                case "NOT_FOUND":
                    res.status(404).json({ success: false, message: "Task not found" });
                    return;
                default:
                    res.status(500).json({ success: false, message: "Internal server error" });
                    return;
                }
            }
            
            res.status(201).json({ success: true, message: "Task created", data: result.getValue()! });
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
                switch (result.getError()!.message) 
                {
                case "FAILOVER":
                    res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
                    return;
                case "DB_ERROR":
                    res.status(400).json({ success: false, message: "Failed to update task" });
                    return;
                case "NOTHING_CHANGED":
                    res.status(200).json({ success: true, message: "No fields were changed" });
                    return;
                case "FORBIDDEN":
                    res.status(403).json({ success: false, message: "You do not have permission to update this task" });
                    return;
                case "NOT_FOUND":
                    res.status(404).json({ success: false, message: "Task not found" });
                    return;
                default:
                    res.status(500).json({ success: false, message: "Internal server error" });
                    return;
                }
            }
            
            res.status(201).json({ success: true, message: "Task created", data: result.getValue()! });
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
                switch (result.getError()!.message) 
                {
                case "FAILOVER":
                    res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
                    return;
                case "DB_ERROR":
                    res.status(400).json({ success: false, message: "Failed to delete task" });
                    return;
                case "NOTHING_CHANGED":
                    res.status(200).json({ success: true, message: "No fields were changed" });
                    return;
                case "FORBIDDEN":
                    res.status(403).json({ success: false, message: "You do not have permission to delete this task" });
                    return;
                case "NOT_FOUND":
                    res.status(404).json({ success: false, message: "Task not found" });
                    return;
                default:
                    res.status(500).json({ success: false, message: "Internal server error" });
                    return;
                }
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

            const dto = req.body;

            const result = await this.taskAsigneeService.create(dto);
            if (result.isErr) 
            { 
                switch (result.getError()!.message) 
                {
                    case "FAILOVER":
                    res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
                    return;
                    case "DB_ERROR":
                    res.status(400).json({ success: false, message: "Task assignment failed" });
                    return;
                    default:
                    res.status(500).json({ success: false, message: "Internal server error" });
                    return;
                } 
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
                switch (result.getError()!.message) 
                {
                case "FAILOVER":
                    res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
                    return;
                case "DB_ERROR":
                    res.status(400).json({ success: false, message: "Failed to delete assignment to task" });
                    return;
                case "NOTHING_CHANGED":
                    res.status(200).json({ success: true, message: "No fields were changed" });
                    return;
                case "FORBIDDEN":
                    res.status(403).json({ success: false, message: "You do not have permission to delete this assignment" });
                    return;
                case "NOT_FOUND":
                    res.status(404).json({ success: false, message: "Assignment not found" });
                    return;
                default:
                    res.status(500).json({ success: false, message: "Internal server error" });
                    return;
                }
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
                switch (created.getError()!.message) 
                {
                    case "FAILOVER":
                        res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
                        return;
                    case "DB_ERROR":
                        res.status(400).json({ success: false, message: "Failed to create comment" });
                        return;
                    default:
                        res.status(500).json({ success: false, message: "Internal server error" });
                        return;
                }
            }

            res.status(201).json({ success: true, message: "Comment created", data: created });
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
                switch (result.getError()!.message) 
                {
                case "FAILOVER":
                    res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
                    return;
                case "DB_ERROR":
                    res.status(400).json({ success: false, message: "Failed to delete comment" });
                    return;
                case "NOTHING_CHANGED":
                    res.status(200).json({ success: true, message: "No fields were changed" });
                    return;
                case "FORBIDDEN":
                    res.status(403).json({ success: false, message: "You do not have permission to delete this comment" });
                    return;
                case "NOT_FOUND":
                    res.status(404).json({ success: false, message: "Comment not found" });
                    return;
                default:
                    res.status(500).json({ success: false, message: "Internal server error" });
                    return;
                }

                res.status(200).json({ success: true, message: "Comment deleted" });
            }
        }
        catch (err)
        {
            console.error("Delete comment error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router { return this.router; }
}