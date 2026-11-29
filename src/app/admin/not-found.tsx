import { SearchX } from "lucide-react";
import Link from "next/link";
import { AdminCard } from "@/components/admin/common/admin-card";
import { EmptyState } from "@/components/admin/common/empty-state";
import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <AdminCard>
      <EmptyState
        icon={SearchX}
        title="We couldn't find that record"
        description="It may have been deleted from the demo data, or the link is out of date."
        action={
          <Button asChild>
            <Link href="/admin">Back to dashboard</Link>
          </Button>
        }
      />
    </AdminCard>
  );
}
