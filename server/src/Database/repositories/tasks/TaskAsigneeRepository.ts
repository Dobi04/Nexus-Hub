import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITaskAsigneeRepository} from "../../../Domain/repositories/tasks/ITaskAsigneeRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import {TaskAsignee} from "../../../Domain/models/TaskAsignee";
import { Result } from '../../../Domain/types/Result';
import { RepositoryError } from "../../../Domain/enums/RepositoryError";
import { mapRepositoryError } from "../../../Domain/types/ResultError";

export class TaskAsigneeRepository implements ITaskAsigneeRepository
{
    public constructor (
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}
    
    private map(r: RowDataPacket): TaskAsignee
    {
        return new TaskAsignee(r.TASK_ID, r.USER_ID, r.ASSIGNED_AT, r.ASSIGNED_BY);
    }

    async getByTaskId(taskId: number): Promise<Result<TaskAsignee[]>>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return Result.err(RepositoryError.DB_ERROR);

        try
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM task_assignees WHERE task_id = ?`, [taskId]);
            return Result.ok(rows.map((r) => this.map(r)));
        }
        catch (err)
        {
            this.logger.error("TaskAsigneeRepository", "getByTaskId failed", err);
            return mapRepositoryError(err);
        }
        finally { res.conn.release(); }
    }

    async create(taskAsignee: TaskAsignee): Promise<Result<TaskAsignee>>
    {
        const res = await this.db.getWriteConnection();    
        if (!res.success)
        {
            if (this.db.isSystemPromoting()) return Result.err(RepositoryError.FAILOVER, "Cannot add task assignees right now!");
            return Result.err(RepositoryError.DB_ERROR);
        }

        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO task_assignees (task_id, user_id, assigned_at, assigned_by) VALUES (?, ?, ?, ?)`, [taskAsignee.taskId, taskAsignee.userId, taskAsignee.assignedAt, taskAsignee.assignedBy]);
            return Result.ok(new TaskAsignee(result.insertId, taskAsignee.userId, taskAsignee.assignedAt, taskAsignee.assignedBy));
        } 
        catch (err) 
        {
            this.logger.error("TaskAsigneeRepository", "create failed", err);
            return mapRepositoryError(err);
        } 
        finally { res.conn.release(); }
    }

    async delete(taskId: number, userId: number): Promise<Result<boolean>>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success)
        {
            if (this.db.isSystemPromoting()) return Result.err(RepositoryError.FAILOVER, "Cannot remove any task assignees right now!");
            return Result.err(RepositoryError.DB_ERROR);
        }

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM task_assignees WHERE task_id = ? AND user_id = ?`, [taskId, userId]);
          if (result.affectedRows === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to remove anyone!");
          return Result.ok(true);
        }
        catch (err) 
        {
          this.logger.error("TaskAsigneeRepository", "delete failed", err);
          return mapRepositoryError(err);
        } 
        finally { res.conn.release(); }
    }
}