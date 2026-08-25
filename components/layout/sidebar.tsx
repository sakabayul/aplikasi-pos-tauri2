"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  ReceiptText,
  Package,
  Boxes,
  Users,
  Wallet,
  BarChart3,
  Settings,
  Store,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuthStore } from "@/stores/auth.store";
import { UserRole } from "@/domain/auth/types";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  roles?: UserRole[];
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "POS Kasir",
    href: "/pos",
    icon: ShoppingCart,
  },
  {
    title: "Transaksi",
    href: "/transactions",
    icon: ReceiptText,
  },
  {
    title: "Produk & Kategori",
    href: "/products",
    icon: Package,
  },
  {
    title: "Stok & Mutasi",
    href: "/inventory",
    icon: Boxes,
  },
  {
    title: "Pelanggan",
    href: "/customers",
    icon: Users,
  },
  {
    title: "Biaya & Kas",
    href: "/expenses",
    icon: Wallet,
  },
  {
    title: "Laporan Bisnis",
    href: "/reports",
    icon: BarChart3,
    roles: [UserRole.ADMIN],
  },
  {
    title: "Pengaturan",
    href: "/settings",
    icon: Settings,
    roles: [UserRole.ADMIN],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();
  const session = useAuthStore((state) => state.session);
  const userRole = session?.role ?? UserRole.ADMIN;

  const filteredNavItems = NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(userRole);
  });

  return (
    <TooltipProvider delayDuration={100}>
      <aside
        className={cn(
          "relative flex flex-col border-r border-border/60 bg-sidebar text-sidebar-foreground transition-all duration-300 select-none z-30 shrink-0",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Branding Header */}
        <div className="flex h-16 items-center px-4 border-b border-border/50 justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 overflow-hidden font-bold tracking-tight text-foreground"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Store className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="text-base font-bold leading-tight truncate">
                  POS Toko
                </span>
                <span className="text-xs text-muted-foreground font-normal">
                  Retail Desktop
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
          {filteredNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;

            const linkContent = (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  collapsed && "justify-center px-0 py-2.5"
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="truncate">{item.title}</span>}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                  <TooltipContent side="right" className="font-medium">
                    {item.title}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return linkContent;
          })}
        </nav>

        {/* User Info / Role Footer */}
        <div className="border-t border-border/50 p-3">
          {!collapsed ? (
            <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-muted/40 text-xs">
              <div className="flex items-center gap-2 truncate">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div className="truncate">
                  <p className="font-medium truncate">{session?.name ?? "Administrator"}</p>
                  <p className="text-muted-foreground uppercase text-[10px] tracking-wider">
                    {userRole}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleCollapse}
                className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex justify-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleCollapse}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
