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
      try {
        const tags = await this.tagService.getAll();
        res.status(200).json({ success: true, data: tags });
      } catch (err) {
        console.error("Get all tags error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async addTag(req: Request, res: Response): Promise<void> {
      try {
        const tag: CreateTagDto = req.body;
        if(tag.name.trim() === "") { res.status(400).json({success: false, message:"Tag must have a name"}); return; }
        const result = await this.tagService.addTag(tag);
        if(result === null) { res.status(400).json({ success: false, message:"Failed to add tag" }); return; }
        res.status(201).json({ success: true, message: "Tag added", data: result });
      } catch (err) {
        console.error("Add tag error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async deleteTag(req: Request, res: Response): Promise<void> {
      try {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
        const ok = await this.tagService.deleteTag(id);
        if(!ok) { res.status(404).json({ success: false, message: "Failed to delete tag or tag not found" }); return; }
        res.status(200).json({ success: true, message: "Tag deleted" });
      } catch (err) {
        console.error("Delete tag error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    public getRouter(): Router { return this.router; }
}