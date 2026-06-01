import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITaskCommentRepository} from "../../../Domain/repositories/tasks/ICommentRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import {TaskComment} from "../../../Domain/models/TaskComment";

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

    async getByTaskId(taskId: number): Promise<TaskComment[]>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return [];

        try
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM task_comments WHERE task_id = ?`, [taskId]);
            return rows.map((r) => this.map(r));
        }
        catch (err)
        {
            this.logger.error("CommentRepository", "getByTaskId failed", err);
            return [];
        }
        finally { res.conn.release(); }
    }

    async getById(taskId: number, commentId: number): Promise<TaskComment>
    {
        const res = await this.db.getReadConnection();
        if (!res.success) return new TaskComment();

        try
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM task_comments WHERE task_id = ? AND id = ?`, [taskId, commentId]);
            if (rows.length === 0) return new TaskComment();
            return this.map(rows[0]);
        }
        catch (err)
        {
            this.logger.error("CommentRepository", "getById failed", err);
            return new TaskComment();
        }
        finally { res.conn.release(); }
    }

    async create(comment: TaskComment): Promise<TaskComment>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success) return new TaskComment();

        try 
        {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO task_comments (id, task_id, user_id, content) VALUES (?, ?, ?, ?)`, [comment.id, comment.taskId, comment.userId, comment.content]);
            return new TaskComment(result.insertId, comment.taskId, comment.userId, comment.content);
        } 
        catch (err) 
        {
            this.logger.error("CommentRepository", "create failed", err);
            return new TaskComment();
        } 
        finally { res.conn.release(); }
    }

    async delete(taskId: number, commentId: number): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();
        if (!res.success) return false;

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM task_comments WHERE task_id = ? AND id = ?`, [taskId, commentId]);
          return result.affectedRows > 0;
        }
        catch (err) 
        {
          this.logger.error("CommentRepository", "delete failed", err);
          return false;
        } 
        finally { res.conn.release(); }
    }
}