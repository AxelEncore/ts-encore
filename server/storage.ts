import { 
  users, 
  projects, 
  boards, 
  tasks, 
  comments, 
  projectMembers,
  type User, 
  type InsertUser,
  type Project,
  type InsertProject,
  type Board,
  type InsertBoard,
  type Task,
  type InsertTask,
  type Comment,
  type InsertComment,
  type ProjectMember
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;

  // Project methods
  getProjects(userId: string): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;
  addProjectMember(projectId: string, userId: string, role: string): Promise<ProjectMember>;
  removeProjectMember(projectId: string, userId: string): Promise<boolean>;
  getProjectMembers(projectId: string): Promise<(ProjectMember & { user: User })[]>;

  // Board methods
  getBoards(projectId: string): Promise<Board[]>;
  getBoard(id: string): Promise<Board | undefined>;
  createBoard(board: InsertBoard): Promise<Board>;
  updateBoard(id: string, updates: Partial<Board>): Promise<Board | undefined>;
  deleteBoard(id: string): Promise<boolean>;

  // Task methods
  getTasks(boardId: string): Promise<(Task & { assignee?: User })[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  getTasksByAssignee(assigneeId: string): Promise<Task[]>;

  // Comment methods
  getComments(taskId: string): Promise<(Comment & { author: User })[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<boolean>;

  // Stats methods
  getUserStats(userId: string): Promise<{
    totalTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    completedTasks: number;
    overdueTasks: number;
  }>;
  getProjectStats(projectId: string): Promise<{
    totalTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    completedTasks: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Project methods
  async getProjects(userId: string): Promise<Project[]> {
    const result = await db
      .select({
        id: projects.id,
        name: projects.name,
        description: projects.description,
        color: projects.color,
        ownerId: projects.ownerId,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(
        or(
          eq(projects.ownerId, userId),
          eq(projectMembers.userId, userId)
        )
      )
      .leftJoin(projectMembers, eq(projects.id, projectMembers.projectId))
      .orderBy(desc(projects.createdAt));
    
    // Remove duplicates
    const uniqueProjects = result.filter((project, index, arr) => 
      arr.findIndex(p => p.id === project.id) === index
    );
    
    return uniqueProjects;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const [project] = await db.update(projects).set(updates).where(eq(projects.id, id)).returning();
    return project || undefined;
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id));
    return (result.rowCount || 0) > 0;
  }

  async addProjectMember(projectId: string, userId: string, role: string): Promise<ProjectMember> {
    const [member] = await db.insert(projectMembers).values({
      projectId,
      userId,
      role: role as any
    }).returning();
    return member;
  }

  async removeProjectMember(projectId: string, userId: string): Promise<boolean> {
    const result = await db.delete(projectMembers).where(
      and(
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, userId)
      )
    );
    return (result.rowCount || 0) > 0;
  }

  async getProjectMembers(projectId: string): Promise<(ProjectMember & { user: User })[]> {
    return await db
      .select()
      .from(projectMembers)
      .innerJoin(users, eq(projectMembers.userId, users.id))
      .where(eq(projectMembers.projectId, projectId))
      .then(rows => rows.map(row => ({
        ...row.project_members,
        user: row.users
      })));
  }

  // Board methods
  async getBoards(projectId: string): Promise<Board[]> {
    return await db
      .select()
      .from(boards)
      .where(eq(boards.projectId, projectId))
      .orderBy(asc(boards.createdAt));
  }

  async getBoard(id: string): Promise<Board | undefined> {
    const [board] = await db.select().from(boards).where(eq(boards.id, id));
    return board || undefined;
  }

  async createBoard(board: InsertBoard): Promise<Board> {
    const [newBoard] = await db.insert(boards).values(board).returning();
    return newBoard;
  }

  async updateBoard(id: string, updates: Partial<Board>): Promise<Board | undefined> {
    const [board] = await db.update(boards).set(updates).where(eq(boards.id, id)).returning();
    return board || undefined;
  }

  async deleteBoard(id: string): Promise<boolean> {
    const result = await db.delete(boards).where(eq(boards.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Task methods
  async getTasks(boardId: string): Promise<(Task & { assignee?: User })[]> {
    return await db
      .select()
      .from(tasks)
      .leftJoin(users, eq(tasks.assigneeId, users.id))
      .where(eq(tasks.boardId, boardId))
      .orderBy(asc(tasks.position))
      .then(rows => rows.map(row => ({
        ...row.tasks,
        assignee: row.users || undefined
      })));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task || undefined;
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values([task]).returning();
    return newTask;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    const [task] = await db.update(tasks).set(updates).where(eq(tasks.id, id)).returning();
    return task || undefined;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getTasksByAssignee(assigneeId: string): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.assigneeId, assigneeId))
      .orderBy(desc(tasks.createdAt));
  }

  // Comment methods
  async getComments(taskId: string): Promise<(Comment & { author: User })[]> {
    return await db
      .select()
      .from(comments)
      .innerJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.taskId, taskId))
      .orderBy(asc(comments.createdAt))
      .then(rows => rows.map(row => ({
        ...row.comments,
        author: row.users
      })));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const result = await db.delete(comments).where(eq(comments.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Stats methods
  async getUserStats(userId: string): Promise<{
    totalTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    completedTasks: number;
    overdueTasks: number;
  }> {
    const userTasks = await this.getTasksByAssignee(userId);
    const now = new Date();
    
    return {
      totalTasks: userTasks.length,
      pendingTasks: userTasks.filter(t => t.status === 'todo').length,
      inProgressTasks: userTasks.filter(t => t.status === 'inprogress').length,
      completedTasks: userTasks.filter(t => t.status === 'done').length,
      overdueTasks: userTasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done').length,
    };
  }

  async getProjectStats(projectId: string): Promise<{
    totalTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    completedTasks: number;
  }> {
    const projectBoards = await this.getBoards(projectId);
    const allTasks = [];
    
    for (const board of projectBoards) {
      const boardTasks = await this.getTasks(board.id);
      allTasks.push(...boardTasks);
    }
    
    return {
      totalTasks: allTasks.length,
      pendingTasks: allTasks.filter(t => t.status === 'todo').length,
      inProgressTasks: allTasks.filter(t => t.status === 'inprogress').length,
      completedTasks: allTasks.filter(t => t.status === 'done').length,
    };
  }
}

export const storage = new DatabaseStorage();
