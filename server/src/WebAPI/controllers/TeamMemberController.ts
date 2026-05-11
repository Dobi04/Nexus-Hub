import { Router, Request, Response } from "express";
import { ITeamMemberService } from "../../Domain/services/teammembers/ITeamMemberService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { CreateTeamMemberDto } from "../../Domain/DTOs/teamMembers/CreateTeamMemberDto";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";

export class TeamMemberController {
    private readonly router = Router();

    public constructor(private readonly teamMemberService: ITeamMemberService) {
        this.router.post("/:id/members", authenticate, this.addTeamMember.bind(this));
        this.router.patch("/:id/members/:userId/role", authenticate, this.updateMemberRole.bind(this));
        this.router.delete("/:id/members/:userId", authenticate, this.deleteMember.bind(this));
    }

    private async addTeamMember(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}
        const dto: CreateTeamMemberDto = req.body;
        dto.teamId = id;
        const result = await this.teamMemberService.addTeamMember(dto, req.user!.id);
        if(!result) { res.status(500).json({ success: false, message: "Failed to add member to the team" }); return;}
        res.status(201).json({ success: true });
    }

    private async updateMemberRole(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        const userId = parseInt(req.params.userId as string);
        if(isNaN(id) || isNaN(userId)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}
        const role : TeamMemberRole = req.body;
        if(!Object.values(TeamMemberRole).includes(role)) { res.status(400).json({ success: false, message:"Invalid role"}); }
        const ok = await this.teamMemberService.updateMemberRole(role, id, userId);
        res.status(ok ? 200 : 500).json({success: ok}); 
    }

    private async deleteMember(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        const userId = parseInt(req.params.userId as string);
        if(isNaN(id) || isNaN(userId)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}
        const ok = await this.teamMemberService.deleteMember(id, userId);
        res.status(ok ? 200 : 500).json({success: ok});
    }
    
    public getRouter(): Router { return this.router; }
}