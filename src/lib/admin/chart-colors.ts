export const CHART = {
  rose: "#c77d91",
  burgundy: "#783b50",
  roseSoft: "#e9c4cf",
  grid: "#eee8e7",
  axis: "#74696d",
  previous: "#c9bfc2",
  success: "#23845b",
  warning: "#d99a35",
  danger: "#d9534f",
  info: "#5588c7",
} as const;

/** Colours for order-status slices. */
export const STATUS_COLORS: Record<string, string> = {
  delivered: CHART.success,
  shipped: CHART.info,
  processing: CHART.rose,
  pending: CHART.warning,
  cancelled: CHART.danger,
};
