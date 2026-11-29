import {
  Ban,
  Banknote,
  Boxes,
  Building2,
  Image as ImageIcon,
  CreditCard,
  FileText,
  FolderTree,
  Languages,
  LayoutDashboard,
  Layers,
  Megaphone,
  MessageSquareText,
  Package,
  PackageSearch,
  Receipt,
  ScrollText,
  Settings,
  ShoppingCart,
  Star,
  TicketPercent,
  TrendingUp,
  Truck,
  Undo2,
  Users,
  BellRing,
  Bell,
  ChartColumn,
  Gem,
} from "lucide-react";
import type { AdminNavGroup, AdminNavItem, Crumb } from "@/types/admin/admin";

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    id: "catalog",
    label: "Catalog",
    items: [
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Collections", href: "/admin/collections", icon: Layers },
      { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    items: [
      { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
      { label: "Cancellations", href: "/admin/cancellations", icon: Ban },
      { label: "Returns", href: "/admin/returns", icon: Undo2 },
      { label: "Refunds", href: "/admin/refunds", icon: Banknote },
      { label: "Invoices", href: "/admin/invoices", icon: FileText },
    ],
  },
  {
    id: "customers",
    label: "Customers",
    items: [
      { label: "All Customers", href: "/admin/customers", icon: Users },
      { label: "Wholesale Customers", href: "/admin/wholesale", tab: "customers", defaultTab: true, icon: Building2 },
      { label: "Wholesale Enquiries", href: "/admin/wholesale", tab: "enquiries", icon: MessageSquareText },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    items: [
      { label: "Discounts & Coupons", href: "/admin/discounts", tab: "coupons", defaultTab: true, icon: TicketPercent },
      { label: "Promotional Offers", href: "/admin/discounts", tab: "offers", icon: Megaphone },
      { label: "Homepage Banners", href: "/admin/banners", icon: ImageIcon },
      { label: "Featured Collections", href: "/admin/featured-collections", icon: Gem },
      { label: "Customer Reviews", href: "/admin/reviews", icon: Star },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    items: [
      { label: "Sales Reports", href: "/admin/reports", tab: "sales", defaultTab: true, icon: ChartColumn },
      { label: "Revenue Reports", href: "/admin/reports", tab: "revenue", icon: TrendingUp },
      { label: "Inventory Reports", href: "/admin/reports", tab: "inventory", icon: PackageSearch },
    ],
  },
  {
    id: "communication",
    label: "Communication",
    items: [
      { label: "Notifications", href: "/admin/notifications", tab: "overview", defaultTab: true, icon: Bell },
      { label: "Back-in-Stock Requests", href: "/admin/notifications", tab: "back-in-stock", icon: BellRing },
    ],
  },
  {
    id: "configuration",
    label: "Configuration",
    items: [
      { label: "General Settings", href: "/admin/settings/general", icon: Settings, matchPrefixes: ["/admin/settings"] },
      { label: "Languages", href: "/admin/settings/languages", icon: Languages },
      { label: "Shipping Settings", href: "/admin/settings/shipping", icon: Truck },
      { label: "Payment Settings", href: "/admin/settings/payments", icon: CreditCard },
      { label: "GST & Tax Settings", href: "/admin/settings/tax", icon: Receipt },
      { label: "Store Policies", href: "/admin/settings/policies", icon: ScrollText },
    ],
  },
];

export const ALL_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV.flatMap((g) => g.items);

/**
 * Whether a nav item should show as active for the current URL.
 * Items that share a page are told apart by the `tab` query param.
 */
export function isNavItemActive(item: AdminNavItem, pathname: string, tab: string | null): boolean {
  const onPage =
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  if (item.tab) {
    if (pathname !== item.href) return false;
    const current = tab ?? ALL_NAV_ITEMS.find((i) => i.href === item.href && i.defaultTab)?.tab ?? null;
    return current === item.tab;
  }

  // "General Settings" is the settings entry: only it is active on the bare /admin/settings hub,
  // the other settings pages match their own href below.
  if (item.matchPrefixes && pathname === "/admin/settings") return true;
  return onPage;
}

const TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/products": "Products",
  "/admin/products/new": "Add Product",
  "/admin/categories": "Categories",
  "/admin/collections": "Collections",
  "/admin/inventory": "Inventory",
  "/admin/orders": "Orders",
  "/admin/cancellations": "Cancellations",
  "/admin/returns": "Returns",
  "/admin/refunds": "Refunds",
  "/admin/invoices": "Invoices",
  "/admin/customers": "Customers",
  "/admin/wholesale": "Wholesale",
  "/admin/discounts": "Discounts & Coupons",
  "/admin/banners": "Homepage Banners",
  "/admin/featured-collections": "Featured Collections",
  "/admin/reviews": "Customer Reviews",
  "/admin/reports": "Reports & Analytics",
  "/admin/notifications": "Notifications",
  "/admin/settings": "Settings",
  "/admin/settings/general": "General Settings",
  "/admin/settings/languages": "Languages",
  "/admin/settings/shipping": "Shipping Settings",
  "/admin/settings/payments": "Payment Settings",
  "/admin/settings/tax": "GST & Tax Settings",
  "/admin/settings/policies": "Store Policies",
};

const DETAIL_LABEL: Record<string, (id: string) => string> = {
  "/admin/products": () => "Edit Product",
  "/admin/orders": (id) => `Order ${id}`,
  "/admin/customers": () => "Customer Profile",
};

/** Breadcrumbs and page title derived from the URL, so each page doesn't have to pass them. */
export function getAdminCrumbs(pathname: string): { crumbs: Crumb[]; title: string } {
  const segments = pathname.split("/").filter(Boolean); // ["admin", "products", "123"]
  const crumbs: Crumb[] = [{ label: "Dashboard", href: "/admin" }];
  let path = "/admin";
  for (let i = 1; i < segments.length; i++) {
    const parent = path;
    path += `/${segments[i]}`;
    const known = TITLES[path];
    const label = known ?? DETAIL_LABEL[parent]?.(decodeURIComponent(segments[i])) ?? segments[i];
    crumbs.push({ label, href: path });
  }
  const last = crumbs[crumbs.length - 1];
  const title = pathname === "/admin" ? "Dashboard" : last.label;
  // Drop the leading "Dashboard" crumb on the dashboard itself and the link on the final crumb.
  const finalCrumbs = pathname === "/admin" ? [{ label: "Demo Admin" }] : crumbs.map((c, i) => (i === crumbs.length - 1 ? { label: c.label } : c));
  return { crumbs: finalCrumbs, title };
}
