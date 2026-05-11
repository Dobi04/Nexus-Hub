import { Request, Response, Router } from "express";
import { IProjectWatcherService } from "../../Domain/services/projectwatchers/IProjectWatcherService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { ProjectWatcherDto } from "../../Domain/DTOs/projectwatchers/ProjectWatchersDto";

export class ProjectWatcherController {
    private readonly router = Router();

    public constructor(private readonly projectWatcherService: IProjectWatcherService) {
        this.router.post("/:id/watch", authenticate, this.startWatching.bind(this));
        this.router.delete("/:id/watch", authenticate, this.stopWatching.bind(this));
    }

    private async startWatching(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
        const dto: ProjectWatcherDto = req.body;
        const result = await this.projectWatcherService.addWatcher(dto);
        res.status(result ? 201 : 400).json({success: result});
    }

    private async stopWatching(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
        const dto: ProjectWatcherDto = req.body;
        const result = await this.projectWatcherService.removeMember(dto);
        res.status(result ? 200 : 500).json({success: result});
    }

    public getRouter(): Router { return this.router; }
}