"use client";

import { ChevronDown } from "lucide-react";
import { statusLabel } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { allowedNext } from "@/lib/admin/order-actions";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/admin/order";

interface OrderStatusMenuProps {
  status: OrderStatus;
  orderId: string;
  onChange: (next: OrderStatus) => void;
  label?: string;
  className?: string;
}

/** Dropdown offering only the valid next statuses (forward steps, or cancel before shipping). */
export function OrderStatusMenu({ status, orderId, onChange, label = "Update status", className }: OrderStatusMenuProps) {
  const options = allowedNext(status);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={options.length === 0}>
        <Button variant="outline" size="sm" className={cn("h-9 bg-white", className)} aria-label={`${label} for order ${orderId}`}>
          {options.length === 0 ? "Final" : label}
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Move order to</DropdownMenuLabel>
        {options.map((s) => (
          <div key={s}>
            {s === "cancelled" && <DropdownMenuSeparator />}
            <DropdownMenuItem onSelect={() => onChange(s)} className={s === "cancelled" ? "text-danger-fg focus:text-danger-fg" : undefined}>
              {s === "cancelled" ? "Cancel order" : statusLabel(s)}
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
