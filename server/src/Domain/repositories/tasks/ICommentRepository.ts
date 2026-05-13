import {TaskComment} from "../../models/TaskComment";

export interface ITaskCommentRepository
{
    create(comment: TaskComment): Promise<TaskComment>;
    delete(comment: TaskComment): Promise<boolean>; // brisanje sopstvenog komentara
}