"use client";

import React from "react";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  children: React.ReactNode;
  showSidebar?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({ children, showSidebar = true }) => {
  return (
    <div className="min-h-screen flex flex-col text-[#142D4E]">
      <Navbar />
      <div className="flex flex-1 max-w-[1440px] w-full mx-auto">
        {showSidebar && <Sidebar />}
        <main className="flex-1 min-w-0 px-4 py-7 sm:px-8 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
};
