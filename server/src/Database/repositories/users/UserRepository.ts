import { RowDataPacket, ResultSetHeader } from "mysql2";
import { IUserRepository } from "../../../Domain/repositories/users/IUserRepository";
import { User } from "../../../Domain/models/User";
import { UserRole } from "../../../Domain/enums/UserRole";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { AuthInfo } from "../../../Domain/types/AuthInfo";
import { Result } from "../../../Domain/types/Result";
import { RepositoryError } from "../../../Domain/enums/RepositoryError";
import { mapRepositoryError } from "../../../Domain/types/ResultError";

export class UserRepository implements IUserRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): User {
    return new User(r.ID, r.USERNAME, r.EMAIL, r.ROLE as UserRole, r.PASSWORDHASH, r.ISACTIVE ?? true, r.NAME  ?? "", r.SURNAME ?? "",r.PICTURE);
  }

  async create(user: User): Promise<User> {
    const res = await this.db.getWriteConnection();
    if (!res.success) return new User();
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO users (username, email, role, passwordHash) VALUES (?, ?, ?, ?)`,
        [user.username, user.email, user.role, user.passwordHash]
      );
      if (result.insertId === 0) return new User();
      return new User(result.insertId, user.username, user.email, user.role, user.passwordHash);
    } catch (err) {
      this.logger.error("UserRepository", "create failed", err);
      return new User();
    } finally { res.conn.release(); }
  }

  async findById(id: number): Promise<User> {
    const res = await this.db.getReadConnection();
    if (!res.success) return new User();
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM users WHERE id = ?`, [id]);
      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err) {
      this.logger.error("UserRepository", "findById failed", err);
      return new User();
    } finally { res.conn.release(); }
  }

  /** Reads a replica first. A user who is not there yet may be new, so the master is checked too. */
  async findAuthInfo(id: number): Promise<Result<AuthInfo>> {
    const fromReplica = await this.readAuthInfo(id, () => this.db.getReadConnection());
    if (fromReplica.isErr && fromReplica.getError() === RepositoryError.NOT_FOUND)
      return this.readAuthInfo(id, () => this.db.getWriteConnection());
    return fromReplica;
  }

  private async readAuthInfo(id: number, connect: () => ReturnType<DbManager["getReadConnection"]>): Promise<Result<AuthInfo>> {
    const res = await connect();
    if (!res.success) return Result.err(RepositoryError.DB_ERROR);
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT ID, USERNAME, ROLE, ISACTIVE FROM users WHERE ID = ?`, [id]);
      if (rows.length === 0) return Result.err(RepositoryError.NOT_FOUND, "User not found");
      const r = rows[0];
      return Result.ok({ id: r.ID, username: r.USERNAME, role: r.ROLE as UserRole, isActive: Boolean(r.ISACTIVE) });
    } catch (err) {
      this.logger.error("UserRepository", "findAuthInfo failed", err);
      return mapRepositoryError(err);
    } finally { res.conn.release(); }
  }

  async findByUsername(username: string): Promise<User> {
    const res = await this.db.getReadConnection();
    if (!res.success) return new User();
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM users WHERE username = ?`, [username]);
      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err) {
      this.logger.error("UserRepository", "findByUsername failed", err);
      return new User();
    } finally { res.conn.release(); }
  }

  async findByEmail(email: string): Promise<User> {
    const res = await this.db.getReadConnection();
    if (!res.success) return new User();
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM users WHERE email = ?`, [email]);
      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err) {
      this.logger.error("UserRepository", "findByEmail failed", err);
      return new User();
    } finally { res.conn.release(); }
  }

  async findAll(): Promise<User[]> {
    const res = await this.db.getReadConnection();
    if (!res.success) return [];
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM users ORDER BY id ASC`);
      return rows.map((r) => this.map(r));
    } catch (err) {
      this.logger.error("UserRepository", "findAll failed", err);
      return [];
    } finally { res.conn.release(); }
  }

  async update(user: User): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res.success) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET username = ?, email = ?, role = ?, name = ?, surname = ?, picture = ? WHERE id = ?`,
        [user.username, user.email, user.role, user.name, user.surname, user.image, user.id]
      );
      return result.affectedRows > 0;
    } catch (err) {
      this.logger.error("UserRepository", "update failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async deactivate(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res.success) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET isActive = 0 WHERE id = ?`, [id]
      );
      return result.affectedRows > 0;
    } catch (err) {
      this.logger.error("UserRepository", "deactivate failed", err);
      return false;
    } finally { res.conn.release(); }
  }
  
  async exists(id: number): Promise<boolean> {
    const res = await this.db.getReadConnection();
    if (!res.success) return false;
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as cnt FROM users WHERE id = ?`, [id]
      );
      return (rows[0]?.cnt ?? 0) > 0;
    } catch (err) {
      this.logger.error("UserRepository", "exists failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async promote(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res.success) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `update users SET ROLE = 'ADMIN' where ID = ?;`, [id]
      );
      return result.affectedRows > 0;
    } catch (err) {
      this.logger.error("UserRepository", "promotion failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}
