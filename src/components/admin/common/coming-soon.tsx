import { Hammer } from "lucide-react";
import { AdminCard } from "./admin-card";
import { EmptyState } from "./empty-state";
import { PageHeader } from "./page-header";

interface ComingSoonProps {
  title: string;
  description: string;
  phase: number;
  /** What will live here, shown as a short list. */
  planned?: string[];
}

/** Temporary page body used while a section is still being built. */
export function ComingSoon({ title, description, phase, planned }: ComingSoonProps) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <AdminCard>
        <EmptyState
          icon={Hammer}
          title={`Coming in Phase ${phase}`}
          description="This screen is part of the admin build plan. The navigation, layout and shared components around it are already live."
          action={
            planned && (
              <ul className="flex max-w-md flex-wrap justify-center gap-2">
                {planned.map((p) => (
                  <li key={p} className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
                    {p}
                  </li>
                ))}
              </ul>
            )
          }
        />
      </AdminCard>
    </>
  );
}
