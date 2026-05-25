import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITaskAsigneeRepository} from "../../../Domain/repositories/tasks/ITaskAsigneeRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import {TaskAsignee} from "../../../Domain/models/TaskAsignee";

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

    async getByTaskId(taskId: number): Promise<TaskAsignee[]>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return [];

        try
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM task_asignees WHERE task_id = ?`, [taskId]);
            return rows.map((r) => this.map(r));
        }
        catch (err)
        {
            this.logger.error("TaskAsigneeRepository", "getByTaskId failed", err);
            return [];
        }
        finally { res.conn.release(); }
    }

    async create(taskAsignee: TaskAsignee): Promise<TaskAsignee>
    {
        const res = await this.db.getWriteConnection();    
        if (!res.success) return new TaskAsignee();

        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO task_asignees (task_id, user_id, assigned_at, assigned_by) VALUES (?, ?, ?, ?)`, [taskAsignee.taskId, taskAsignee.userId, taskAsignee.assignedAt, taskAsignee.assignedBy]);
            return new TaskAsignee(result.insertId, taskAsignee.userId, taskAsignee.assignedAt, taskAsignee.assignedBy);
        } 
        catch (err) 
        {
            this.logger.error("TaskAsigneeRepository", "create failed", err);
            return new TaskAsignee();
        } 
        finally { res.conn.release(); }
    }

    async delete(taskId: number, userId: number): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success) return false;

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM task_asignees WHERE task_id = ? AND user_id = ?`, [taskId, userId]);
          return result.affectedRows > 0;
        }
        catch (err) 
        {
          this.logger.error("TaskAsigneeRepository", "delete failed", err);
          return false;
        } 
        finally { res.conn.release(); }
    }
}