import React from "react";
import { useLocation, Link } from "wouter";
import { Inbox, CalendarDays, Calendar, PlusCircle, Tag } from "lucide-react";

interface MobileNavigationProps {
  onAddTask: () => void;
}

export function MobileNavigation({ onAddTask }: MobileNavigationProps) {
  const [location] = useLocation();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-2 py-3 flex justify-between z-10">
      <Link href="/">
        <a className="flex flex-col items-center justify-center w-1/5">
          <Inbox className={location === "/" ? "text-[#3f51b5]" : "text-neutral-400"} />
          <span className={`text-xs mt-1 ${location === "/" ? "text-[#3f51b5]" : "text-neutral-400"}`}>
            All Tasks
          </span>
        </a>
      </Link>

      <Link href="/today">
        <a className="flex flex-col items-center justify-center w-1/5">
          <CalendarDays className={location === "/today" ? "text-[#3f51b5]" : "text-neutral-400"} />
          <span className={`text-xs mt-1 ${location === "/today" ? "text-[#3f51b5]" : "text-neutral-400"}`}>
            Today
          </span>
        </a>
      </Link>

      <button
        className="flex flex-col items-center justify-center w-1/5"
        onClick={onAddTask}
      >
        <PlusCircle className="text-[#ff4081] h-10 w-10 -mt-8" />
        <span className="text-xs mt-1 text-[#ff4081]">Add</span>
      </button>

      <Link href="/upcoming">
        <a className="flex flex-col items-center justify-center w-1/5">
          <Calendar className={location === "/upcoming" ? "text-[#3f51b5]" : "text-neutral-400"} />
          <span className={`text-xs mt-1 ${location === "/upcoming" ? "text-[#3f51b5]" : "text-neutral-400"}`}>
            Upcoming
          </span>
        </a>
      </Link>

      <Link href="/categories">
        <a className="flex flex-col items-center justify-center w-1/5">
          <Tag className={location === "/categories" ? "text-[#3f51b5]" : "text-neutral-400"} />
          <span className={`text-xs mt-1 ${location === "/categories" ? "text-[#3f51b5]" : "text-neutral-400"}`}>
            Categories
          </span>
        </a>
      </Link>
    </div>
  );
}
