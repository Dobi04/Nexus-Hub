import { Router, Request, Response } from "express";
import { IHealthService } from "../../Domain/services/health/IHealthService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export class HealthController {
    private readonly router = Router();

    public constructor(private readonly healthService: IHealthService) {
        this.router.get("/health", this.ping.bind(this));
        this.router.get("/health/db", authenticate, authorize(UserRole.ADMIN), this.dbStatus.bind(this));
        this.router.post("/health/failover", authenticate, authorize(UserRole.ADMIN), this.failover.bind(this));
    }

    private ping(_req: Request, res: Response): void {
        res.status(200).json({ success: true, message: "Server is running", data: new Date() });
    }

    private dbStatus(_req: Request, res: Response): void {
        try {
            res.status(200).json({ success: true, data: this.healthService.getDbStatus() });
        } catch (err) {
            res.status(500).json({ success: false, message: "Could not retrieve database status at this time" });
        }
    }

    private async failover(req: Request, res: Response): Promise<void> {
        try {
            const { slaveIndex } = req.body;

            if (slaveIndex === undefined || typeof slaveIndex !== "number") {
                res.status(400).json({ success: false, message: "slaveIndex is required" });
                return;
            }
            
            const result = await this.healthService.failover(slaveIndex);
            if(!result) {
                res.status(400).json({ success: false, message: "Promoting slave to master failed" });
                return
            }
            res.status(200).json({ success: true, message: `Slave ${slaveIndex} promoted to master` });
        } catch (err) {
            console.error("Failover error: ", err);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router { return this.router; }
}