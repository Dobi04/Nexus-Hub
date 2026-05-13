import { Router, Request, Response } from "express";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";
import { CreateTeamMemberDto } from "../../Domain/DTOs/teams/CreateTeamMemberDto";
import { ITeamMemberService } from "../../Domain/services/teams/ITeamMemberService";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamDto } from "../../Domain/DTOs/teams/TeamDto";

export class TeamController {
    private readonly router = Router();

    public constructor(
        private readonly teamService: ITeamService,
        private readonly teamMemberService: ITeamMemberService
    ) {
        this.router.get("/teams/", authenticate, this.getUserTeams.bind(this));
        this.router.get("/teams/all", authenticate, authorize(UserRole.ADMIN), this.getAllTeams.bind(this));
        this.router.post("/teams/", authenticate, this.createTeam.bind(this));
        this.router.get("/teams/:id", authenticate, this.getTeamById.bind(this));
        this.router.put("/teams/:id", authenticate, this.updateTeamDetails.bind(this));
        this.router.delete("/teams/:id", authenticate, this.deleteTeam.bind(this));

        //Team member routes
        this.router.post("/teams/:id/members", authenticate, this.addTeamMember.bind(this));
        this.router.patch("/teams/:id/members/:userId/role", authenticate, this.updateMemberRole.bind(this));
        this.router.delete("/teams/:id/members/:userId", authenticate, this.deleteMember.bind(this));
    }

    private async getUserTeams(req: Request, res: Response): Promise<void> {
        const teams = await this.teamService.getByUserId(req.user!.id);
        res.status(200).json({ success: true, data: teams });
    }

    private async getAllTeams(req: Request, res: Response): Promise<void> {
        const teams = await this.teamService.getAll();
        res.status(200).json({ success: true, data: teams});
    }

    private async createTeam(req: Request, res: Response): Promise<void> {
        const dto: CreateTeamDto = req.body;
        if (!dto.name || dto.name.length < 2 || dto.name.length > 80) {
            res.status(400).json({success: false,message: "Invalid name"});
            return;
        }
        const result: TeamDto = await this.teamService.create(dto, req.user!.id);
        if(result.id === 0) { res.status(400).json({ success: false, message: "Team creation failed" }); }
        res.status(201).json({ success: true });
    }

    private async getTeamById(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}
        const result = await this.teamService.getById(id);
        const [team, users] = result!;
        if(!result) { res.status(404).json({success: false, message: "Team not found"}); return;}
        res.status(200).json({success: true, data: [team, users]});
    }

    private async updateTeamDetails(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({success: false, message: "Invalid ID"}); return; }
        const dto: CreateTeamDto = req.body;
        const ok = await this.teamService.update(id, dto, req.user!.id);
        if(!ok) { res.status(404).json({ success: false, message: "Team not Found" }); return; }
        res.status(200).json({ success: true, message: "Team updated"});
    }

    private async deleteTeam(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({success: false, message: "Invalid ID"}); return; }
        const ok = await this.teamService.delete(id);
        res.status(ok ? 200 : 500).json({success: ok});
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