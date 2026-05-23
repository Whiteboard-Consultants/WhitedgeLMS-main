
"use client";

import { useSidebar } from "./ui/sidebar";
import { Skeleton } from "./ui/skeleton";
import { UserNav } from "./user-nav";
import { useAuth } from "@/hooks/use-auth";

export function UserActions() {
  const { isMounted } = useSidebar();
  const { isClient } = useAuth();

  // Only prevent rendering during initial hydration
  if (!isClient || !isMounted) {
    return <div className="h-10 w-[152px]" />; // Prevent layout shift without flickering skeleton
  }
  
  return <UserNav />;
}
