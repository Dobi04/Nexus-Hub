import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITaskCommentRepository} from "../../../Domain/repositories/tasks/ICommentRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import {TaskComment} from "../../../Domain/models/TaskComment";
import { Result } from "../../../Domain/types/Result";

export class CommentRepository implements ITaskCommentRepository
{
    public constructor (
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}
    
    private map(r: RowDataPacket): TaskComment
    {
        return new TaskComment(r.ID, r.TASK_ID, r.USER_ID, r.CONTENT);
    }

    async getByTaskId(taskId: number): Promise<Result<TaskComment[]>>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return Result.err(new Error("DB_ERROR"));

        try
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM task_comments WHERE task_id = ?`, [taskId]);
            return Result.ok(rows.map((r) => this.map(r)));
        }
        catch (err)
        {
            this.logger.error("CommentRepository", "getByTaskId failed", err);
            return Result.err(new Error("DB_ERROR"));
        }
        finally { res.conn.release(); }
    }

    async getById(taskId: number, commentId: number): Promise<Result<TaskComment>>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return Result.err(new Error("DB_ERROR"));

        try
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM task_comments WHERE task_id = ? AND id = ?`, [taskId, commentId]);
            if(rows.length === 0) return Result.err(new Error("NOT_FOUND"));
            return Result.ok(this.map(rows[0]));
        }
        catch (err)
        {
            this.logger.error("CommentRepository", "getById failed", err);
            return Result.err(new Error("DB_ERROR"));
        }
        finally { res.conn.release(); }
    }

    async create(comment: TaskComment): Promise<Result<TaskComment>>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success)
        {
            if(this.db.isSystemPromoting()) return Result.err(new Error("FAILOVER"));
            return Result.err(new Error("DB_ERROR"));
        }

        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO task_comments (id, task_id, user_id, content) VALUES (?, ?, ?, ?)`, [comment.id, comment.taskId, comment.userId, comment.content]);
            return Result.ok(new TaskComment(result.insertId, comment.taskId, comment.userId, comment.content));
        } 
        catch (err) 
        {
            this.logger.error("CommentRepository", "create failed", err);
            return Result.err(new Error("DB_ERROR"));
        } 
        finally { res.conn.release(); }
    }

    async delete(taskId: number, commentId: number): Promise<Result<boolean>>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success)
        {
            if(this.db.isSystemPromoting()) return Result.err(new Error("FAILOVER"));
            return Result.err(new Error("DB_ERROR"));
        }

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM task_comments WHERE task_id = ? AND id = ?`, [taskId, commentId]);
          if (result.affectedRows === 0) return Result.err(new Error("DB_ERROR"));
          return Result.ok(true);
        }
        catch (err) 
        {
          this.logger.error("CommentRepository", "delete failed", err);
          return Result.err(new Error("DB_ERROR"));
        } 
        finally { res.conn.release(); }
    }
}