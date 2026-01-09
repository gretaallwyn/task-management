import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { Star, StarOff, MoreVertical, Edit, Trash2, Clock } from "lucide-react";
import { TaskWithCategory } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

interface TaskCardProps {
  task: TaskWithCategory;
  onEdit: (task: TaskWithCategory) => void;
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const { toast } = useToast();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-[#ff9800] bg-opacity-10 text-[#ff9800]';
      case 'medium': return 'bg-[#2196f3] bg-opacity-10 text-[#2196f3]';
      case 'low': return 'bg-[#4caf50] bg-opacity-10 text-[#4caf50]';
      default: return 'bg-[#2196f3] bg-opacity-10 text-[#2196f3]';
    }
  };

  const handleToggleComplete = async () => {
    try {
      await apiRequest('PATCH', `/api/tasks/${task.id}`, {
        completed: !task.completed
      });

      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        description: task.completed
          ? "Task marked as incomplete!"
          : "Task marked as complete!",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update task",
      });
    }
  };

  const handleToggleImportant = async () => {
    try {
      await apiRequest('PATCH', `/api/tasks/${task.id}`, {
        important: !task.important
      });

      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        description: task.important
          ? "Task unmarked as important!"
          : "Task marked as important!",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update task",
      });
    }
  };

  const handleDeleteTask = async () => {
    try {
      await apiRequest('DELETE', `/api/tasks/${task.id}`);

      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        description: "Task deleted successfully!"
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete task",
      });
    }
  };

  const formatDueDate = (date: Date | string | null | undefined) => {
    if (!date) return 'No due date';

    const dueDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (dueDate.toDateString() === today.toDateString()) {
      return `Today, ${format(dueDate, 'h:mm a')}`;
    } else if (dueDate.toDateString() === tomorrow.toDateString()) {
      return `Tomorrow, ${format(dueDate, 'h:mm a')}`;
    } else {
      return format(dueDate, 'MMM d, h:mm a');
    }
  };

  return (
    <div className="task-card bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-1">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center">
            <Checkbox
              checked={task.completed}
              onCheckedChange={handleToggleComplete}
              className={task.completed ? "text-green-500" : ""}
            />
            <span
              className={`ml-3 text-lg font-medium leading-tight ${
                task.completed
                  ? "text-neutral-300 line-through"
                  : "text-neutral-500"
              }`}
            >
              {task.title}
            </span>
          </div>
          <div className="flex items-center">
            <button
              className="text-neutral-400 hover:text-[#ff9800] p-1"
              onClick={handleToggleImportant}
            >
              {task.important ? (
                <Star className="h-5 w-5 text-[#ff9800] fill-[#ff9800]" />
              ) : (
                <StarOff className="h-5 w-5" />
              )}
            </button>
            <button className="text-neutral-400 hover:text-neutral-500 p-1 ml-1">
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </div>

        <p className={`text-sm mb-4 ml-8 ${
          task.completed
            ? "text-neutral-300 line-through"
            : "text-neutral-400"
        }`}>
          {task.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Clock className="h-4 w-4 text-neutral-300" />
            <span className={`text-xs ml-1 ${
              task.completed
                ? "text-neutral-300"
                : "text-neutral-400"
            }`}>
              {formatDueDate(task.dueDate)}
            </span>
          </div>

          {task.category && (
            <div className="flex items-center">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: task.category.color }}
              ></span>
              <span className={`text-xs ml-1 ${
                task.completed
                  ? "text-neutral-300"
                  : "text-neutral-400"
              }`}>
                {task.category.name}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-neutral-200 px-4 py-2 flex justify-between items-center bg-neutral-50">
        <div className="flex items-center">
          {task.completed ? (
            <span className="bg-[#4caf50] bg-opacity-10 text-[#4caf50] text-xs px-2 py-1 rounded">
              Completed
            </span>
          ) : (
            <span className={`${getPriorityColor(task.priority)} text-xs px-2 py-1 rounded`}>
              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
            </span>
          )}
        </div>

        <div className="flex items-center">
          <button
            className="text-neutral-400 hover:text-neutral-500 p-1"
            onClick={() => onEdit(task)}
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            className="text-neutral-400 hover:text-[#f44336] p-1 ml-1"
            onClick={handleDeleteTask}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
