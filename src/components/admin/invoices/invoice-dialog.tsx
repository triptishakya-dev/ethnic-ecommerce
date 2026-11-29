"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { AdminOrder } from "@/types/admin/order";
import type { Invoice } from "@/types/admin/sales";
import { InvoicePreview } from "./invoice-preview";

interface InvoiceDialogProps {
  invoice: Invoice | null;
  order?: AdminOrder;
  onClose: () => void;
}

/** Invoice preview with a Print button that uses the browser's print dialog. */
export function InvoiceDialog({ invoice, order, onClose }: InvoiceDialogProps) {
  return (
    <Dialog open={Boolean(invoice)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="flex max-h-[94dvh] w-[calc(100vw-1rem)] max-w-[56rem] flex-col gap-0 overflow-hidden bg-muted p-0 sm:max-w-[56rem]">
        <DialogTitle className="sr-only">Invoice {invoice?.number}</DialogTitle>
        <DialogDescription className="sr-only">Printable GST invoice preview</DialogDescription>
        <div className="no-print flex items-center justify-between gap-3 border-b border-border bg-white px-4 py-3 pr-14">
          <p className="min-w-0 truncate text-sm font-semibold">Invoice {invoice?.number}</p>
          <Button type="button" className="h-9" onClick={() => window.print()}>
            <Printer /> Print invoice
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-5">{invoice && <InvoicePreview invoice={invoice} order={order} />}</div>
      </DialogContent>
    </Dialog>
  );
}
