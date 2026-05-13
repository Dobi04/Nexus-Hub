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

    async create(comment: TaskComment): Promise<TaskComment>
    {
        const res = await this.db.getWriteConnection();
        if (!res) return new TaskComment();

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

    async delete(comment: TaskComment): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();
        if (!res) return false;

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM task_comments WHERE id = ? AND user_id = ?`, [comment.id, comment.userId]);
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