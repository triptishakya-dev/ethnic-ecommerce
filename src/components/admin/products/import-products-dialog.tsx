"use client";

import { FileSpreadsheet, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { downloadCsv } from "@/lib/admin/csv";

const TEMPLATE_HEADER = ["name", "sku", "category", "mrp", "price", "wholesale_price", "stock", "fabric", "colour"];

function parse(text: string) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const rows = lines.map((l) => l.split(",").map((c) => c.replace(/^"|"$/g, "").trim()));
  return { header: rows[0] ?? [], body: rows.slice(1) };
}

/** Demo-only import: reads a CSV in the browser and shows a preview. Nothing is imported. */
export function ImportProductsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { toast } = useAdminToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; header: string[]; body: string[][] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setFile(null);
    setError(null);
  };

  const read = async (f: File | undefined) => {
    if (!f) return;
    if (!/\.csv$/i.test(f.name)) return setError("Please choose a .csv file.");
    const text = await f.text();
    const { header, body } = parse(text);
    if (header.length === 0 || body.length === 0) return setError("That file looks empty. It needs a header row and at least one product.");
    setError(null);
    setFile({ name: f.name, header, body });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) reset();
      }}
    >
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Import products</DialogTitle>
          <DialogDescription>Demo UI: your CSV is previewed in the browser, but no products are created.</DialogDescription>
        </DialogHeader>

        {!file ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted/30 px-4 py-10 text-center text-muted-foreground transition-colors hover:border-brand-rose hover:text-foreground"
          >
            <Upload className="h-7 w-7" strokeWidth={1.5} />
            <span className="text-sm font-medium">Choose a CSV file</span>
            <span className="text-xs">Columns: {TEMPLATE_HEADER.join(", ")}</span>
          </button>
        ) : (
          <div className="min-w-0 rounded-xl border border-border">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm">
              <FileSpreadsheet className="h-4 w-4 text-brand-burgundy" />
              <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
              <span className="text-xs text-muted-foreground">{file.body.length} rows</span>
            </div>
            <div className="max-h-48 overflow-auto">
              <table className="w-full min-w-[28rem] text-xs">
                <thead className="bg-muted/50 text-left text-muted-foreground">
                  <tr>
                    {file.header.slice(0, 5).map((h) => (
                      <th key={h} className="px-3 py-2 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {file.body.slice(0, 4).map((r, i) => (
                    <tr key={i}>
                      {r.slice(0, 5).map((c, j) => (
                        <td key={j} className="max-w-[10rem] truncate px-3 py-2">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <input ref={inputRef} type="file" accept=".csv,text/csv" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} />
        {error && (
          <p role="alert" className="text-sm text-danger-fg">
            {error}
          </p>
        )}

        <DialogFooter className="gap-2 sm:justify-between">
          <Button type="button" variant="ghost" className="h-10 justify-start px-2 text-xs" onClick={() => downloadCsv("product-import-template.csv", [TEMPLATE_HEADER, ["Sample Saree", "AM-SR-9999", "sarees", 5999, 3999, 2900, 20, "Silk", "Red"]])}>
            Download template
          </Button>
          <div className="flex gap-2">
            {file && (
              <Button type="button" variant="outline" className="h-10" onClick={reset}>
                Choose another
              </Button>
            )}
            <Button
              type="button"
              className="h-10"
              disabled={!file}
              onClick={() => {
                toast({ title: "Import is a demo", description: `${file?.body.length} rows were read but nothing was added.`, tone: "info" });
                onOpenChange(false);
                reset();
              }}
            >
              Import (demo)
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
