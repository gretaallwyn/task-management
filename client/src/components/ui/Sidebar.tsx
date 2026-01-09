import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import {
  Inbox,
  CalendarDays,
  Calendar,
  Flag,
  CheckSquare,
  Plus,
  Settings,
  Menu,
  X
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";

interface SidebarProps {
  categories: { id: number; name: string; color: string }[];
  counts: {
    all: number;
    today: number;
    upcoming: number;
    important: number;
  };
}

export function Sidebar({ categories, counts }: SidebarProps) {
  const [location] = useLocation();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleAddCategory = () => {
    toast({
      description: "Category functionality is not implemented yet."
    });
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  // Hide sidebar on mobile if not open
  if (isMobile && !isOpen) {
    return (
      <button
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-md text-neutral-400 hover:text-neutral-500"
      >
        <Menu className="h-5 w-5" />
      </button>
    );
  }

  return (
    <>
      {isMobile && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={toggleSidebar}
        ></div>
      )}
      <nav className={`sidebar w-64 bg-white h-full shadow-md fixed top-0 left-0 bottom-0 flex flex-col z-50 ${isMobile ? 'slide-in' : ''}`}>
        <div className="py-6 px-4 border-b border-neutral-200 flex items-center justify-between">
          <h1 className="text-2xl font-medium text-[#3f51b5]">TaskMaster</h1>
          {isMobile && (
            <button
              onClick={toggleSidebar}
              className="text-neutral-400 hover:text-neutral-500"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="py-6 px-4 flex-1 overflow-y-auto">
          <div className="mb-8">
            <h2 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-3">Main</h2>
            <ul>
              <li className="mb-2">
                <Link href="/">
                  <a className={`flex items-center py-2 px-3 rounded ${
                    location === "/"
                      ? "bg-[#3f51b5] bg-opacity-10 text-[#3f51b5]"
                      : "text-neutral-400 hover:bg-neutral-100"
                  }`}>
                    <Inbox className="mr-3 h-5 w-5" />
                    <span>All Tasks</span>
                    <span className={`ml-auto text-xs px-2 py-1 rounded-full ${
                      location === "/"
                        ? "bg-[#3f51b5] text-white"
                        : "bg-neutral-200 text-neutral-500"
                    }`}>
                      {counts.all}
                    </span>
                  </a>
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/today">
                  <a className={`flex items-center py-2 px-3 rounded ${
                    location === "/today"
                      ? "bg-[#3f51b5] bg-opacity-10 text-[#3f51b5]"
                      : "text-neutral-400 hover:bg-neutral-100"
                  }`}>
                    <CalendarDays className="mr-3 h-5 w-5" />
                    <span>Today</span>
                    <span className={`ml-auto text-xs px-2 py-1 rounded-full ${
                      location === "/today"
                        ? "bg-[#3f51b5] text-white"
                        : "bg-neutral-200 text-neutral-500"
                    }`}>
                      {counts.today}
                    </span>
                  </a>
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/upcoming">
                  <a className={`flex items-center py-2 px-3 rounded ${
                    location === "/upcoming"
                      ? "bg-[#3f51b5] bg-opacity-10 text-[#3f51b5]"
                      : "text-neutral-400 hover:bg-neutral-100"
                  }`}>
                    <Calendar className="mr-3 h-5 w-5" />
                    <span>Upcoming</span>
                    <span className={`ml-auto text-xs px-2 py-1 rounded-full ${
                      location === "/upcoming"
                        ? "bg-[#3f51b5] text-white"
                        : "bg-neutral-200 text-neutral-500"
                    }`}>
                      {counts.upcoming}
                    </span>
                  </a>
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/important">
                  <a className={`flex items-center py-2 px-3 rounded ${
                    location === "/important"
                      ? "bg-[#3f51b5] bg-opacity-10 text-[#3f51b5]"
                      : "text-neutral-400 hover:bg-neutral-100"
                  }`}>
                    <Flag className="mr-3 h-5 w-5" />
                    <span>Important</span>
                    <span className={`ml-auto text-xs px-2 py-1 rounded-full ${
                      location === "/important"
                        ? "bg-[#3f51b5] text-white"
                        : "bg-neutral-200 text-neutral-500"
                    }`}>
                      {counts.important}
                    </span>
                  </a>
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/completed">
                  <a className={`flex items-center py-2 px-3 rounded ${
                    location === "/completed"
                      ? "bg-[#3f51b5] bg-opacity-10 text-[#3f51b5]"
                      : "text-neutral-400 hover:bg-neutral-100"
                  }`}>
                    <CheckSquare className="mr-3 h-5 w-5" />
                    <span>Completed</span>
                  </a>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">Categories</h2>
              <button
                className="text-[#3f51b5] hover:text-[#303f9f] p-1"
                onClick={handleAddCategory}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <ul>
              {categories.map(category => (
                <li key={category.id} className="mb-2">
                  <Link href={`/category/${category.id}`}>
                    <a className={`flex items-center py-2 px-3 rounded ${
                      location === `/category/${category.id}`
                        ? "bg-[#3f51b5] bg-opacity-10 text-[#3f51b5]"
                        : "text-neutral-400 hover:bg-neutral-100"
                    }`}>
                      <span
                        className="w-3 h-3 rounded-full mr-3"
                        style={{ backgroundColor: category.color }}
                      ></span>
                      <span>{category.name}</span>
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 border-t border-neutral-200">
          <div className="flex items-center">
            <Avatar className="w-8 h-8 mr-3">
              <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="User profile" />
              <AvatarFallback>AM</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-neutral-500">Alex Morgan</p>
              <p className="text-xs text-neutral-400">alex@example.com</p>
            </div>
            <button className="ml-auto text-neutral-400 hover:text-neutral-500">
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
