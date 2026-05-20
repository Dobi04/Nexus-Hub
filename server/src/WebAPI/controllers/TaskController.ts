import {Request, Response, Router} from "express";
import {ITaskService} from "../../Domain/services/tasks/ITaskService";
import {ITaskAsigneeService} from "../../Domain/services/tasks/ITaskAsigneeService";
import { ITaskCommentService } from "../../Domain/services/tasks/ITaskCommentService";
import {authenticate} from "../../Middlewares/authentification/AuthMiddleware";
import {TaskPriority} from "../../Domain/enums/TaskPriority";
import { TaskStatus } from "../../Domain/enums/TaskStatus";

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
            if (isNaN(projectId)) { res.status(400).json({ success: false, message: "Invalid project id" }); return; }

            const tasks = await this.taskService.getAll(projectId);
            res.status(200).json({ success: true, data: tasks });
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
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const [task, comments, asignees] = await this.taskService.getById(id);
            if (task.id === 0) { res.status(404).json({ success: false, message: "Task not found" }); return; }

            res.status(200).json({ success: true, data: { task, comments, asignees } });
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

            if (dto.title.trim() === "" || dto.title.length < 2 || dto.title.length > 200) 
            {
                res.status(400).json({ success: false, message: "Title is required and must be between 2 and 200 characters" });
            }

            if (!Object.values(TaskPriority).includes(dto.priority))
            {
                res.status(400).json({ success: false, message: "Invalid task priority" });
                return;
            }

            if (dto.estimatedHours < 0.5 || dto.estimatedHours > 500)
            {
                res.status(400).json({ success: false, message: "Invalid estimated hours, must be between 0.5 and 500" });
                return;
            }

            if (dto.deadline < new Date())
            {
                res.status(400).json({ success: false, message: "Deadline must be in the future" });
                return;
            }

            const createdTask = await this.taskService.create(dto);
            if (createdTask.id === 0) { res.status(500).json({ success: false, message: "Failed to create task" }); return; }

            res.status(201).json({ success: true, data: createdTask }); // MOZDA SAMO API RESPONSE, NE DATA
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
            const ok = await this.taskService.update(id, dto.title, dto.description, dto.priority, dto.deadline);
            if (!ok) { res.status(404).json({ success: false, message: "Task not found or update failed" }); return; }

            res.status(200).json({ success: true, message: "Task updated" });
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
            
            const ok = await this.taskService.updateStatus(id, status);
            if (!ok) { res.status(404).json({ success: false, message: "Task not found or update failed" }); return; }

            res.status(200).json({ success: true, message: "Task status updated" });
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

            const ok = await this.taskService.delete(id);
            if (!ok) { res.status(404).json({ success: false, message: "Task not found or delete failed" }); return; }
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

            const created = await this.taskAsigneeService.create(dto);
            if (!created) { res.status(400).json({ success: false, message: "Failed to assign user to task" }); return; }

            res.status(201).json({ success: true, message: "User assigned to task", data: created });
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

            const ok = await this.taskAsigneeService.delete(taskId, userId);
            if (!ok) { res.status(404).json({ success: false, message: "Assignment not found or delete failed" }); return; }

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
            if (!created) { res.status(400).json({ success: false, message: "Failed to create comment" }); return; }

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

            const ok = await this.taskCommentService.delete(taskId, commentId, userId);
            if (!ok) { res.status(404).json({ success: false, message: "Comment not found or trying to delete someone else's comment" }); return; }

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