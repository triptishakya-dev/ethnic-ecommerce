import type { MeasurementField } from "@/types/admin/product";

/**
 * Suggested measurement fields per category. They are only a starting point: every field can be
 * edited or removed, and custom fields can be added, so products never share a forced set.
 */
export const MEASUREMENT_PRESETS: Record<string, { label: string; placeholder: string; options?: string[] }[]> = {
  sarees: [
    { label: "Saree length", placeholder: "e.g. 5.5 metres (216 in)" },
    { label: "Saree width", placeholder: "e.g. 1.1 metres (44 in)" },
    { label: "Blouse piece length", placeholder: "e.g. 0.8 metre (unstitched)" },
    { label: "Blouse included", placeholder: "Yes / No", options: ["Yes", "No"] },
  ],
  lehengas: [
    { label: "Waist", placeholder: "e.g. Up to 36 in (adjustable)" },
    { label: "Hip", placeholder: "e.g. Up to 46 in" },
    { label: "Lehenga length", placeholder: "e.g. 41 in" },
    { label: "Blouse length", placeholder: "e.g. 1 metre (unstitched)" },
    { label: "Dupatta length", placeholder: "e.g. 2.5 metres" },
    { label: "Custom size details", placeholder: "e.g. Stitching available (10 days)" },
  ],
  dupattas: [
    { label: "Dupatta length", placeholder: "e.g. 2.5 metres (98 in)" },
    { label: "Dupatta width", placeholder: "e.g. 1 metre (40 in)" },
    { label: "Fabric", placeholder: "e.g. Net with embroidery" },
  ],
};

export function presetFor(category: string) {
  return MEASUREMENT_PRESETS[category] ?? [];
}

const ALL_PRESET_LABELS = new Set(Object.values(MEASUREMENT_PRESETS).flatMap((p) => p.map((f) => f.label.toLowerCase())));

/**
 * Builds the measurement list for a new category: keeps values the admin already typed for matching
 * labels, drops untouched fields from the old preset, keeps custom fields, and adds the new preset.
 */
export function switchMeasurementCategory(current: MeasurementField[], nextCategory: string): MeasurementField[] {
  const filled = new Map(current.filter((f) => f.value.trim()).map((f) => [f.label.toLowerCase(), f]));
  const next: MeasurementField[] = presetFor(nextCategory).map((f) => ({
    label: f.label,
    value: filled.get(f.label.toLowerCase())?.value ?? "",
  }));
  const nextLabels = new Set(next.map((f) => f.label.toLowerCase()));
  // Custom (non-preset) fields the admin added stay, as do filled values from other presets.
  current.forEach((f) => {
    const key = f.label.toLowerCase();
    if (nextLabels.has(key)) return;
    const isPreset = ALL_PRESET_LABELS.has(key);
    if (!isPreset || f.value.trim()) next.push({ label: f.label, value: f.value });
  });
  return next;
}
