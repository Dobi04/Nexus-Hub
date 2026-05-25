import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITaskRepository} from "../../../Domain/repositories/tasks/ITaskRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import {Task} from "../../../Domain/models/Task";
import {TaskPriority} from "../../../Domain/enums/TaskPriority";
import {TaskStatus} from "../../../Domain/enums/TaskStatus";

export class TaskRepository implements ITaskRepository
{
    public constructor (
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): Task
    {
        return new Task(r.ID, r.CREATOR_ID, r.PROJECT_ID, r.TITLE, r.DESCRIPTION, r.PRIORITY, r.DEADLINE, r.STATUS, r.ESTIMATED_HOURS);
    }

    async getAll(projectId: number): Promise<Task[]>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return [];

        try 
        {
          const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM tasks WHERE project_id = ? ORDER BY status ASC`, [projectId]);
          return rows.map((r) => this.map(r));
        } 
        catch (err) 
        {
          this.logger.error("TaskRepository", "getAll failed", err);
          return [];
        } 
        finally { res.conn.release(); }
    }

    async getById(id: number): Promise<Task>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return new Task();

        try 
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM tasks WHERE id = ?`, [id]);
            return rows.length > 0 ? this.map(rows[0]) : new Task();
        } 
        catch (err) 
        {
            this.logger.error("TaskRepository", "getById failed", err);
            return new Task();
        } 
        finally { res.conn.release(); }
    }

    async create(task: Task): Promise<Task>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success) return new Task();

        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO tasks (creator_id, project_id, title, description, priority, deadline, status, estimated_hours) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [task.creatorId, task.projectId, task.title, task.description, task.priority, task.deadline, task.status, task.estimatedHours]);
            return new Task(result.insertId, task.creatorId, task.projectId, task.title, task.description, task.priority, task.deadline, task.status, task.estimatedHours);
        } 
        catch (err) 
        {
            this.logger.error("TaskRepository", "create failed", err);
            return new Task();
        } 
        finally { res.conn.release(); }
    }

    async update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success) return false;

        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE tasks SET title = ?, description = ?, priority = ?, deadline = ? WHERE id = ?`,[title, description, priority, deadline, id]);
            return result.affectedRows > 0;
        } 
        catch (err) 
        {
            this.logger.error("TaskRepository", "update failed", err);
            return false;
        } 
        finally { res.conn.release(); }
    }

    async updateStatus(id: number, status: TaskStatus): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success) return false;

        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE tasks SET status = ? WHERE id = ?`, [status, id]);
            return result.affectedRows > 0;
        } 
        catch (err) 
        {
            this.logger.error("TaskRepository", "updateStatus failed", err);
            return false;
        } 
        finally { res.conn.release(); }
    }

    async delete(id: number): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success) return false;

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM tasks WHERE id = ?`, [id]);
          return result.affectedRows > 0;
        }
        catch (err) 
        {
          this.logger.error("TaskRepository", "delete failed", err);
          return false;
        } 
        finally { res.conn.release(); }
    }
}