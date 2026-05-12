import { Router, Request, Response } from "express";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { ITagService } from "../../Domain/services/tags/ITagService";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import { CreateTagDto } from "../../Domain/DTOs/tags/CreateTagDto";

export class TagController {
    private readonly router = Router();

    public constructor(private readonly tagService: ITagService) {
        this.router.get("/tags/", authenticate, this.getAllTags.bind(this));
        this.router.post("/tags/", authenticate, authorize(UserRole.ADMIN), this.addTag.bind(this))
        this.router.delete("/tags/:id", authenticate, authorize(UserRole.ADMIN), this.deleteTag.bind(this));
    }

    private async getAllTags(req: Request, res: Response): Promise<void> {
        const tags = await this.tagService.getAll();
        res.status(200).json({ success: true, data: tags });
    }

    private async addTag(req: Request, res: Response): Promise<void> {
        const tag: CreateTagDto = req.body;
        if(tag.name.trim() === "") { res.status(400).json({success: false, message:"Tag must have a name"}); return; }
        const result = await this.tagService.addTag(tag);
        if(result === null) { res.status(400).json({ success: false }); return; }
        res.status(400).json({ success: true, data: result });
    }

    private async deleteTag(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
        const ok = await this.tagService.deleteTag(id);
        res.status(ok ? 200 : 500).json({ success: ok });
    }

    public getRouter(): Router { return this.router; }
}