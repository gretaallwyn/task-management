import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { format, isToday, isFuture, differenceInDays, parseISO, startOfDay, isSameDay } from "date-fns";
import { Search, Bell, PlusCircle } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { TaskCard } from "@/components/TaskCard";
import { TaskFormModal } from "@/components/TaskFormModal";
import { MobileNavigation } from "@/components/MobileNavigation";
import { TaskFilters } from "@/components/TaskFilters";
import { Category, TaskWithCategory } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface DashboardProps {
  filter?: string;
}

export default function Dashboard({ filter }: DashboardProps) {
  const [location] = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState("date");
  const [editingTask, setEditingTask] = useState<TaskWithCategory | undefined>(undefined);
  const { toast } = useToast();

  // Fetch tasks
  const { data: tasks = [], isLoading: isLoadingTasks } = useQuery({
    queryKey: ['/api/tasks'],
    staleTime: 1000 * 60, // 1 minute
  });

  // Fetch categories
  const { data: categories = [], isLoading: isLoadingCategories } = useQuery({
    queryKey: ['/api/categories'],
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  // Determine page title based on current route
  const pageTitle = useMemo(() => {
    switch (location) {
      case "/today": return "Today";
      case "/upcoming": return "Upcoming";
      case "/important": return "Important";
      case "/completed": return "Completed";
      default:
        if (location.startsWith("/category/")) {
          const categoryId = parseInt(location.split("/")[2]);
          const category = categories.find((c: Category) => c.id === categoryId);
          return category ? category.name : "Category";
        }
        return "All Tasks";
    }
  }, [location, categories]);

  // Filter tasks based on the current route and filters
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // Filter by route
    if (location === "/today") {
      result = result.filter((task: TaskWithCategory) =>
        task.dueDate && isToday(new Date(task.dueDate))
      );
    } else if (location === "/upcoming") {
      result = result.filter((task: TaskWithCategory) =>
        task.dueDate && isFuture(new Date(task.dueDate)) && !isToday(new Date(task.dueDate))
      );
    } else if (location === "/important") {
      result = result.filter((task: TaskWithCategory) => task.important);
    } else if (location === "/completed") {
      result = result.filter((task: TaskWithCategory) => task.completed);
    } else if (location.startsWith("/category/")) {
      const categoryId = parseInt(location.split("/")[2]);
      result = result.filter((task: TaskWithCategory) => task.categoryId === categoryId);
    }

    // Apply status filter
    if (statusFilter === "active") {
      result = result.filter((task: TaskWithCategory) => !task.completed);
    } else if (statusFilter === "completed") {
      result = result.filter((task: TaskWithCategory) => task.completed);
    }

    // Apply category filter
    if (categoryFilter !== null) {
      result = result.filter((task: TaskWithCategory) => task.categoryId === categoryFilter);
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((task: TaskWithCategory) =>
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query))
      );
    }

    // Sort tasks
    if (sortBy === "date") {
      result.sort((a: TaskWithCategory, b: TaskWithCategory) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else if (sortBy === "priority") {
      const priorityValues = { high: 0, medium: 1, low: 2 };
      result.sort((a: TaskWithCategory, b: TaskWithCategory) => {
        return priorityValues[a.priority as keyof typeof priorityValues] -
               priorityValues[b.priority as keyof typeof priorityValues];
      });
    } else if (sortBy === "name") {
      result.sort((a: TaskWithCategory, b: TaskWithCategory) =>
        a.title.localeCompare(b.title)
      );
    }

    return result;
  }, [tasks, location, statusFilter, categoryFilter, searchQuery, sortBy]);

  // Group tasks by date for display
  const groupedTasks = useMemo(() => {
    const groups: { [key: string]: TaskWithCategory[] } = {
      today: [],
      upcoming: []
    };

    filteredTasks.forEach((task: TaskWithCategory) => {
      if (!task.dueDate) {
        groups.upcoming.push(task);
        return;
      }

      const dueDate = new Date(task.dueDate);
      if (isToday(dueDate)) {
        groups.today.push(task);
      } else {
        groups.upcoming.push(task);
      }
    });

    return groups;
  }, [filteredTasks]);

  // Calculate counts for sidebar
  const counts = useMemo(() => {
    return {
      all: tasks.length,
      today: tasks.filter((task: TaskWithCategory) =>
        task.dueDate && isToday(new Date(task.dueDate))
      ).length,
      upcoming: tasks.filter((task: TaskWithCategory) =>
        task.dueDate && isFuture(new Date(task.dueDate)) && !isToday(new Date(task.dueDate))
      ).length,
      important: tasks.filter((task: TaskWithCategory) => task.important).length
    };
  }, [tasks]);

  // Handle opening the task form for editing
  const handleEditTask = (task: TaskWithCategory) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  // Handle opening the task form for creating a new task
  const handleAddTask = () => {
    setEditingTask(undefined);
    setIsModalOpen(true);
  };

  // Close the task form modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(undefined);
  };

  // Show loading state
  if (isLoadingTasks || isLoadingCategories) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3f51b5] mx-auto"></div>
          <p className="mt-4 text-neutral-500">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-neutral-100">
      {/* Sidebar */}
      <Sidebar categories={categories} counts={counts} />

      {/* Main Content */}
      <main className="main-content flex-1 ml-0 md:ml-64 flex flex-col h-screen">
        {/* Header */}
        <header className="bg-white shadow-sm py-4 px-6 flex items-center justify-between">
          <h1 className="text-xl font-medium text-neutral-500">{pageTitle}</h1>

          <div className="flex items-center">
            <div className="relative mr-4">
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-neutral-100 rounded-full py-2 px-4 pl-10 text-sm text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#3f51b5] focus:bg-white transition-all duration-200"
              />
              <Search className="absolute left-3 top-2.5 text-neutral-400 h-4 w-4" />
            </div>

            <button className="text-neutral-400 hover:text-neutral-500 p-2">
              <Bell className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Task Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Task Filters */}
          <TaskFilters
            onFilterChange={setStatusFilter}
            onCategoryChange={setCategoryFilter}
            onSortChange={setSortBy}
            categories={categories}
          />

          {/* Today Section */}
          {groupedTasks.today.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-medium text-neutral-500 mb-4">Today</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupedTasks.today.map((task: TaskWithCategory) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEditTask}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Section */}
          {groupedTasks.upcoming.length > 0 && (
            <div>
              <h2 className="text-lg font-medium text-neutral-500 mb-4">
                {groupedTasks.today.length > 0 ? "Upcoming" : "Tasks"}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupedTasks.upcoming.map((task: TaskWithCategory) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEditTask}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {filteredTasks.length === 0 && (
            <div className="text-center py-12">
              <div className="text-neutral-400 mb-4 text-5xl">🗒️</div>
              <h3 className="text-xl font-medium text-neutral-500 mb-2">No tasks found</h3>
              <p className="text-neutral-400">
                {searchQuery
                  ? "Try changing your search or filters"
                  : "Start by adding a new task"}
              </p>
              <button
                onClick={handleAddTask}
                className="mt-4 px-4 py-2 bg-[#3f51b5] text-white rounded-md hover:bg-opacity-90"
              >
                Add Task
              </button>
            </div>
          )}
        </div>

        {/* Floating Action Button */}
        <button
          onClick={handleAddTask}
          className="fixed right-6 bottom-20 md:bottom-6 bg-[#ff4081] text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center hover:bg-opacity-90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff4081] z-10"
        >
          <PlusCircle className="h-6 w-6" />
        </button>

        {/* Mobile Navigation */}
        <MobileNavigation onAddTask={handleAddTask} />
      </main>

      {/* Task Form Modal */}
      <TaskFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        editTask={editingTask}
        categories={categories}
      />
    </div>
  );
}
