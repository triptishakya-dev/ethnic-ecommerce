"use client";

import { LifeBuoy, LogOut, RotateCcw, Settings, Store, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { resetAllDemoData } from "@/lib/admin/demo-storage";
import { SITE } from "@/lib/constants";

export function ProfileMenu() {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [helpOpen, setHelpOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Account menu"
            className="flex h-10 items-center gap-2 rounded-lg pl-1 pr-1 transition-colors hover:bg-muted sm:pr-2"
          >
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-brand-burgundy text-xs font-semibold text-white">AD</AvatarFallback>
            </Avatar>
            <span className="hidden text-left leading-tight lg:block">
              <span className="block text-sm font-medium">Admin</span>
              <span className="block text-[11px] text-muted-foreground">Store owner</span>
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-60">
          <DropdownMenuLabel className="font-normal">
            <span className="block text-sm font-semibold">Admin</span>
            <span className="block truncate text-xs text-muted-foreground">{SITE.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="h-10 cursor-pointer">
            <Link href="/admin/settings/general">
              <User /> My Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="h-10 cursor-pointer">
            <Link href="/admin/settings/general">
              <Settings /> Store Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="h-10 cursor-pointer">
            <Link href="/" target="_blank" rel="noopener">
              <Store /> View storefront
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem className="h-10 cursor-pointer" onSelect={() => setHelpOpen(true)}>
            <LifeBuoy /> Help &amp; Support
          </DropdownMenuItem>
          <DropdownMenuItem className="h-10 cursor-pointer" onSelect={() => setResetOpen(true)}>
            <RotateCcw /> Reset demo data
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="h-10 cursor-pointer text-danger-fg focus:text-danger-fg" onSelect={() => setLogoutOpen(true)}>
            <LogOut /> Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Help &amp; Support</DialogTitle>
            <DialogDescription>This is a frontend demo, so there is no live support channel behind it.</DialogDescription>
          </DialogHeader>
          <ul className="space-y-2 text-sm">
            <li className="rounded-lg border border-border p-3">
              <span className="block font-medium">Guides</span>
              <span className="text-muted-foreground">Each page explains what is demo-only. Data lives in your browser.</span>
            </li>
            <li className="rounded-lg border border-border p-3">
              <span className="block font-medium">Reset</span>
              <span className="text-muted-foreground">Use “Reset demo data” in the account menu to restore the sample catalogue and orders.</span>
            </li>
          </ul>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Log out of the admin?"
        description="Demo only — there is no real session. You'll be taken back to the storefront."
        confirmLabel="Log out"
        onConfirm={() => {
          toast({ title: "Logged out (demo)", description: "No session existed — nothing was cleared.", tone: "info" });
          router.push("/");
        }}
      />

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset all demo data?"
        description="Products, orders, coupons and other changes you made in this browser will be restored to the original sample data."
        confirmLabel="Reset data"
        tone="danger"
        onConfirm={() => {
          resetAllDemoData();
          toast({ title: "Demo data reset", description: "Sample data restored." });
        }}
      />
    </>
  );
}
