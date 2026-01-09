import React, { useEffect } from "react";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { InsertTask, insertTaskSchema, TaskWithCategory } from "@shared/schema";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";

// Extend the insert task schema with form validation
const taskFormSchema = insertTaskSchema.extend({
  title: z.string().min(1, "Title is required"),
  dueDate: z.string().optional().nullable(),
  dueTime: z.string().optional().nullable(),
});

// Create a type for our form values
type TaskFormValues = z.infer<typeof taskFormSchema> & {
  dueTime?: string | null;
};

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editTask?: TaskWithCategory;
  categories: { id: number; name: string; color: string }[];
}

export function TaskFormModal({ isOpen, onClose, editTask, categories }: TaskFormModalProps) {
  const { toast } = useToast();

  // Set up the form with default values
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      dueDate: "",
      dueTime: "",
      categoryId: undefined,
      priority: "medium",
      important: false,
      completed: false,
    },
  });

  // Set form values when editing a task
  useEffect(() => {
    if (editTask) {
      const dueDate = editTask.dueDate
        ? new Date(editTask.dueDate).toISOString().split('T')[0]
        : "";

      const dueTime = editTask.dueDate
        ? new Date(editTask.dueDate).toISOString().split('T')[1].substring(0, 5)
        : "";

      form.reset({
        title: editTask.title,
        description: editTask.description || "",
        dueDate,
        dueTime,
        categoryId: editTask.categoryId,
        priority: editTask.priority as "low" | "medium" | "high",
        important: editTask.important,
        completed: editTask.completed,
      });
    } else {
      form.reset({
        title: "",
        description: "",
        dueDate: "",
        dueTime: "",
        categoryId: undefined,
        priority: "medium",
        important: false,
        completed: false,
      });
    }
  }, [editTask, form]);

  // Handle form submission
  const onSubmit = async (data: TaskFormValues) => {
    try {
      // Combine date and time if both are provided
      let dueDate = null;
      if (data.dueDate) {
        if (data.dueTime) {
          dueDate = new Date(`${data.dueDate}T${data.dueTime}`);
        } else {
          dueDate = new Date(`${data.dueDate}T00:00:00`);
        }
      }

      // Prepare the task data for API submission
      const taskData: Partial<InsertTask> = {
        title: data.title,
        description: data.description,
        dueDate: dueDate,
        categoryId: data.categoryId,
        priority: data.priority,
        important: data.important,
        completed: data.completed,
      };

      if (editTask) {
        // Update existing task
        await apiRequest('PATCH', `/api/tasks/${editTask.id}`, taskData);
        toast({
          description: "Task updated successfully!"
        });
      } else {
        // Create new task
        await apiRequest('POST', `/api/tasks`, taskData);
        toast({
          description: "Task created successfully!"
        });
      }

      // Refresh tasks data
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });

      // Close the modal
      onClose();
    } catch (error) {
      console.error("Error saving task:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save task",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 shadow-xl animate-in fade-in-50 slide-in-from-bottom-10">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <h2 className="text-xl font-medium text-neutral-500">
            {editTask ? "Edit Task" : "Add New Task"}
          </h2>
          <button
            className="text-neutral-400 hover:text-neutral-500"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task Title</FormLabel>
                    <FormControl>
                      <input
                        {...field}
                        className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent"
                        placeholder="Enter task title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        rows={3}
                        className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent"
                        placeholder="Enter task description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Due Date</FormLabel>
                      <FormControl>
                        <input
                          type="date"
                          {...field}
                          value={field.value || ""}
                          className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dueTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time</FormLabel>
                      <FormControl>
                        <input
                          type="time"
                          {...field}
                          value={field.value || ""}
                          className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <select
                          className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent appearance-none bg-white"
                          {...field}
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value ? parseInt(value) : undefined);
                          }}
                        >
                          <option value="">Select a category</option>
                          {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <FormControl>
                        <select
                          className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent appearance-none bg-white"
                          {...field}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <FormField
                  control={form.control}
                  name="important"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          id="important"
                        />
                      </FormControl>
                      <FormLabel htmlFor="important" className="text-sm text-neutral-500">
                        Mark as important
                      </FormLabel>
                    </FormItem>
                  )}
                />

                <div>
                  <button
                    type="button"
                    className="px-4 py-2 border border-neutral-300 text-neutral-500 rounded-md mr-2 hover:bg-neutral-50"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#3f51b5] text-white rounded-md hover:bg-opacity-90"
