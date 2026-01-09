import { tasks, categories, type Task, type InsertTask, type Category, type InsertCategory, type TaskWithCategory } from "@shared/schema";
import { format } from "date-fns";

// Modify the interface with any CRUD methods
// you might need
export interface IStorage {
  // Tasks
  getTasks(): Promise<TaskWithCategory[]>;
  getTask(id: number): Promise<TaskWithCategory | undefined>;
  getTasksByDate(date: Date): Promise<TaskWithCategory[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<void>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategory(id: number): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private tasks: Map<number, Task>;
  private categories: Map<number, Category>;
  private taskCurrentId: number;
  private categoryCurrentId: number;

  constructor() {
    this.tasks = new Map();
    this.categories = new Map();
    this.taskCurrentId = 1;
    this.categoryCurrentId = 1;

    // Initialize with default categories
    this.initializeDefaultCategories();
  }

  private initializeDefaultCategories() {
    const defaultCategories: InsertCategory[] = [
      { name: "Work", color: "#2196f3" },
      { name: "Personal", color: "#4caf50" },
      { name: "Shopping", color: "#ff9800" },
      { name: "Health", color: "#f44336" }
    ];

    defaultCategories.forEach(category => {
      this.createCategory(category);
    });
  }

  // Task Methods
  async getTasks(): Promise<TaskWithCategory[]> {
    const tasks = Array.from(this.tasks.values());
    return tasks.map(task => this.addCategoryToTask(task));
  }

  async getTask(id: number): Promise<TaskWithCategory | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    return this.addCategoryToTask(task);
  }

  async getTasksByDate(date: Date): Promise<TaskWithCategory[]> {
    const targetDate = format(date, 'yyyy-MM-dd');

    const tasks = Array.from(this.tasks.values()).filter(task => {
      if (!task.dueDate) return false;
      return format(new Date(task.dueDate), 'yyyy-MM-dd') === targetDate;
    });

    return tasks.map(task => this.addCategoryToTask(task));
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = this.taskCurrentId++;
    const task: Task = { ...insertTask, id };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: number, taskUpdate: Partial<InsertTask>): Promise<Task | undefined> {
    const existingTask = this.tasks.get(id);
    if (!existingTask) return undefined;

    const updatedTask: Task = {
      ...existingTask,
      ...taskUpdate
    };

    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: number): Promise<void> {
    this.tasks.delete(id);
  }

  // Category Methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }

