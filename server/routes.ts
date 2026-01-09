import express, { Request, Response } from "express";
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertTaskSchema, insertCategorySchema } from "@shared/schema";
import { isValid, parseISO } from "date-fns";

export async function registerRoutes(app: Express): Promise<Server> {
  const router = express.Router();

  // Tasks Routes
  router.get("/tasks", async (req: Request, res: Response) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  router.get("/tasks/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid task ID" });
      }

      const task = await storage.getTask(id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      res.json(task);
    } catch (error) {
      console.error("Error fetching task:", error);
      res.status(500).json({ message: "Failed to fetch task" });
    }
  });

  router.get("/tasks/date/:date", async (req: Request, res: Response) => {
    try {
      const dateStr = req.params.date;
      const date = parseISO(dateStr);

      if (!isValid(date)) {
        return res.status(400).json({ message: "Invalid date format. Use ISO format (YYYY-MM-DD)" });
      }

      const tasks = await storage.getTasksByDate(date);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks by date:", error);
      res.status(500).json({ message: "Failed to fetch tasks by date" });
    }
  });

  router.post("/tasks", async (req: Request, res: Response) => {
    try {
      const validatedTask = insertTaskSchema.safeParse(req.body);

      if (!validatedTask.success) {
        return res.status(400).json({
          message: "Invalid task data",
          errors: validatedTask.error.format()
        });
      }

      const newTask = await storage.createTask(validatedTask.data);
      res.status(201).json(newTask);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ message: "Failed to create task" });
    }
  });

  router.patch("/tasks/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid task ID" });
      }

      // Partial validation of the task update data
      const taskUpdateSchema = insertTaskSchema.partial();
      const validatedUpdate = taskUpdateSchema.safeParse(req.body);

      if (!validatedUpdate.success) {
        return res.status(400).json({
          message: "Invalid task update data",
          errors: validatedUpdate.error.format()
        });
      }

      const updatedTask = await storage.updateTask(id, validatedUpdate.data);
      if (!updatedTask) {
        return res.status(404).json({ message: "Task not found" });
      }

      res.json(updatedTask);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  router.delete("/tasks/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid task ID" });
      }

      const task = await storage.getTask(id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      await storage.deleteTask(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // Categories Routes
  router.get("/categories", async (req: Request, res: Response) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  router.post("/categories", async (req: Request, res: Response) => {
    try {
      const validatedCategory = insertCategorySchema.safeParse(req.body);

      if (!validatedCategory.success) {
        return res.status(400).json({
          message: "Invalid category data",
          errors: validatedCategory.error.format()
        });
      }

      const newCategory = await storage.createCategory(validatedCategory.data);
      res.status(201).json(newCategory);
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  // Use the router with prefix
  app.use("/api", router);

  const httpServer = createServer(app);
  return httpServer;
}
