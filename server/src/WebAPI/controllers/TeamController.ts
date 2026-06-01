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

    // TEAM
    private async getUserTeams(req: Request, res: Response): Promise<void> {
        try {
          const teams = await this.teamService.getByUserId(req.user!.id);
          if(teams.isErr) {
            res.status(400).json({ success: false, message: "Failed to get users' teams" });
            return;
          }
          res.status(200).json({ success: true, data: teams.getValue()! });
        } catch (err) {
          console.error("Get user teams error: ", err);
          res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getAllTeams(req: Request, res: Response): Promise<void> {
      try {
        const teams = await this.teamService.getAll();
        if(teams.isErr) {
          res.status(400).json({ success: false, message: "Failed to get all teams" });
          return;
        }
        res.status(200).json({ success: true, data: teams.getValue()! });
      } catch (err) {
        console.error("Get all teams error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async createTeam(req: Request, res: Response): Promise<void> {
      try {
        const dto: CreateTeamDto = req.body;
        if (!dto.name || dto.name.length < 2 || dto.name.length > 80) {
            res.status(400).json({success: false,message: "Naziv tima je obavezan (2-80 karaktera)"});
            return;
        }

        const result = await this.teamService.create(dto, req.user!.id);
        if(result.isErr) {
          switch (result.getError()!.message) {
            case "FAILOVER":
              res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
              return;
            case "DB_ERROR":
              res.status(400).json({ success: false, message: "Team creation failed" });
              return;
            case "ADD_MEMBER_DATABASE_ERROR":
              res.status(400).json({ success: false, message: "Failed to add owner" });
              return;
            default:
                res.status(500).json({ success: false, message: "Internal server error" });
                return;
          }
        }

        res.status(201).json({ success: true, data: result.getValue()! });
      } catch (err) {
        console.error("Create team error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async getTeamById(req: Request, res: Response): Promise<void> {
      try {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}

        const result = await this.teamService.getById(id);
        if(result.isErr) { 
          res.status(404).json({success: false, message: "Team not found"}); 
          return;
        }

        res.status(200).json({success: true, data: result.getValue()! });
      } catch (err) {
        console.error("Get team by id error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async updateTeamDetails(req: Request, res: Response): Promise<void> {
      try {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({success: false, message: "Invalid ID"}); return; }

        const dto: CreateTeamDto = req.body;
        const ok = await this.teamService.update(id, dto, req.user!.id);
        if(ok.isErr) {
          switch(ok.getError()!.message) {
            case "FAILOVER":
              res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
              return;
            case "DB_ERROR":
              res.status(400).json({ success: false, message: "Failed to update team" });
              return;
            case "FORBIDDEN":
              res.status(403).json({ success: false, message: "You do not have permission to update this team" });
              return;
            case "NOTHING_CHANGED":
              res.status(200).json({ success: true, message: "No fields were changed" });
              return;
            case "NOT_FOUND":
              res.status(404).json({ success: false, message: "Team not found" });
              return;
            default:
              res.status(500).json({ success: false, message: "Internal server error" });
              return;
          }
        }

        res.status(200).json({ success: true, message: "Team updated"});
      } catch (err) {
        console.error("Update team details error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async deleteTeam(req: Request, res: Response): Promise<void> {
      try {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({success: false, message: "Invalid ID"}); return; }

        const ok = await this.teamService.delete(id);
        if(ok.isErr){
          switch (ok.getError()!.message) {
            case "DB_ERROR":
              res.status(400).json({ success: false, message: "Team deletion failed" });
              return;
            case "FAILOVER":
              res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
              return;
            case "NOT_FOUND":
              res.status(404).json({ success: false, message: "Team not found" });
              return;
            default:
              res.status(500).json({ success: false, message: "Internal server error" });
              return;
          }
        }

        res.status(200).json({success: true, message: "Team deleted"});
      } catch (err) {
        console.error("Delete team error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    // TEAM MEMBER
    private async addTeamMember(req: Request, res: Response): Promise<void> {
      try {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}

        const dto: CreateTeamMemberDto = req.body;
        dto.teamId = id;
        
        const result = await this.teamMemberService.addTeamMember(dto, req.user!.id);
        
        if(result.isErr) { 
          switch (result.getError()!.message){
            case "FAILOVER":
              res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
              return;
            case "DB_ERROR":
              res.status(400).json({ success: false, message: "Failed to add member" });
              return;
            case "FORBIDDEN":
              res.status(403).json({ success: false, message: "You do not have permission to add members to this team" });
              return;
            case "NOT_FOUND":
              res.status(404).json({ success: false, message: "User not found" });
              return;
            case "DUPLICATE":
              res.status(409).json({ success: false, message: "User is already a member of this team" });
              return;
            default:
              res.status(500).json({ success: false, message: "Internal server error" });
              return;
          }
        }
        res.status(201).json({ success: true, message:"Added team member", data: result.getValue()! });
      } catch (err) {
        console.error("Add team member error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async updateMemberRole(req: Request, res: Response): Promise<void> {
      try {
        const id = parseInt(req.params.id as string);
        const userId = parseInt(req.params.userId as string);
        if(isNaN(id) || isNaN(userId)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}

        const role : TeamMemberRole = req.body.role;
        if(!Object.values(TeamMemberRole).includes(role)) { res.status(400).json({ success: false, message:"Invalid role"}); }

        const ok = await this.teamMemberService.updateMemberRole(role, id, userId, req.user!.id);
        if(ok.isErr) { 
          switch(ok.getError()!.message){
            case "FAILOVER":
              res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
              return;
            case "DB_ERROR":
              res.status(400).json({ success: false, message: "Failed to update team member role" });
              return;
            case "NOT_A_MEMBER":
              res.status(404).json({ success: false, message: "Team member not found" });
              return;
            case "FORBIDDEN":
              res.status(403).json({ success: false, message: "You do not have permission to add members to this team" });
              return;
            default:
              res.status(500).json({ success: false, message: "Internal server error" });
              return;
          }
        }

        res.status(200).json({success: true, message: "Updated team member role"});
      } catch (err) {
        console.error("Update team member role error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      } 
    }

    private async deleteMember(req: Request, res: Response): Promise<void> {
      try {
        const id = parseInt(req.params.id as string);
        const userId = parseInt(req.params.userId as string);
        if(isNaN(id) || isNaN(userId)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}

        const ok = await this.teamMemberService.deleteMember(id, userId);
        if(ok.isErr) { 
          switch (ok.getError()!.message) {
            case "FAILOVER":
              res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
              return;
            case "DB_ERROR":
              res.status(400).json({ success: false, message: "Failed to remove team member from team" });
              return;
            case "NOT_A_MEMBER":
              res.status(404).json({ success: false, message: "Team member not found" });
              return;
            case "FORBIDDEN":
              res.status(403).json({ success: false, message: "You do not have permission to delete members from this team" });
              return;
            default:
              res.status(500).json({ success: false, message: "Internal server error" });
              return;
          }
        }

        res.status(200).json({success: true, message: "Removed team member"});
      } catch (err) {
        console.error("Delete team member error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }
    
    public getRouter(): Router { return this.router; }
}