import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITaskRepository} from "../../../Domain/repositories/tasks/ITaskRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import {Task} from "../../../Domain/models/Task";
import {TaskPriority} from "../../../Domain/enums/TaskPriority";
import {TaskStatus} from "../../../Domain/enums/TaskStatus";
import { Result } from '../../../Domain/types/Result';
import { RepositoryError } from '../../../Domain/enums/RepositoryError';
import { mapRepositoryError } from '../../../Domain/types/ResultError';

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

    async getAll(projectId: number): Promise<Result<Task[]>>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return Result.err(RepositoryError.DB_ERROR);

        try 
        {
          const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM tasks WHERE project_id = ? ORDER BY status ASC`, [projectId]);
          return Result.ok(rows.map((r) => this.map(r)));
        } 
        catch (err) 
        {
          this.logger.error("TaskRepository", "getAll failed", err);
          return mapRepositoryError(err);
        } 
        finally { res.conn.release(); }
    }

    async getById(id: number): Promise<Result<Task>>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return Result.err(RepositoryError.DB_ERROR);

        try 
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM tasks WHERE id = ?`, [id]);
            if (rows.length === 0) return Result.err(RepositoryError.NOT_FOUND, "Did not find any tasks!");
            return Result.ok(this.map(rows[0]));
        } 
        catch (err) 
        {
            this.logger.error("ProjectRepository", "findById failed", err);
            return mapRepositoryError(err);
        }
        finally { res.conn.release(); }
    }

    async create(task: Task): Promise<Result<Task>>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success)
        {
            if(this.db.isSystemPromoting()) return Result.err(RepositoryError.FAILOVER, "Cannot create tasks at this point!");
            return Result.err(RepositoryError.DB_ERROR);
        }

        try 
        {
            console.log(task.projectId);
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO tasks (creator_id, project_id, title, description, priority, deadline, status, estimated_hours) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [task.creatorId, task.projectId, task.title, task.description, task.priority, new Date(task.deadline), TaskStatus.TODO, task.estimatedHours]);
            return Result.ok(new Task(result.insertId, task.creatorId, task.projectId, task.title, task.description, task.priority, task.deadline, task.status, task.estimatedHours));
        } 
        catch (err) 
        {
            this.logger.error("TaskRepository", "create failed", err);
            return mapRepositoryError(err);
        } 
        finally { res.conn.release(); }
    }

    async update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<Result<boolean>>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success)
        {
            if (this.db.isSystemPromoting()) return Result.err(RepositoryError.FAILOVER, "Cannot update any tasks");
            return Result.err(RepositoryError.DB_ERROR);
        }
      
        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE tasks SET title = ?, description = ?, priority = ?, deadline = ? WHERE id = ?`,[title, description, priority, new Date(deadline), id]);
            if (result.affectedRows === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Couldnt update any task!");
            return Result.ok(true);
        } 
        catch (err) 
        {
            this.logger.error("TaskRepository", "update failed", err);
            return mapRepositoryError(err);
        } 
        finally { res.conn.release(); }
    }

    async updateStatus(id: number, status: TaskStatus): Promise<Result<boolean>>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success)
        {
            if (this.db.isSystemPromoting()) return Result.err(RepositoryError.FAILOVER, "Cannot update task status right now!");
            return Result.err(RepositoryError.DB_ERROR);
        }

        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE tasks SET status = ? WHERE id = ?`, [status, id]);
            if (result.affectedRows === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to update any task!");
            return Result.ok(true);
        } 
        catch (err) 
        {
            this.logger.error("TaskRepository", "updateStatus failed", err);
            return mapRepositoryError(err);
        } 
        finally { res.conn.release(); }
    }

    async delete(id: number): Promise<Result<boolean>>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success)
        {
            if (this.db.isSystemPromoting()) return Result.err(RepositoryError.FAILOVER, "Cannot delete any task right now!");
            return Result.err(RepositoryError.DB_ERROR);
        }

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM tasks WHERE id = ?`, [id]);
          if (result.affectedRows === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to delete any task!");
          return Result.ok(true);
        }
        catch (err) 
        {
          this.logger.error("TaskRepository", "delete failed", err);
          return mapRepositoryError(err);
        } 
        finally { res.conn.release(); }
    }
}