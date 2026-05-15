import { computed } from "vue";
import { useDashboardStore } from "@/stores/dashboard";
import { useUIStore } from "@/stores/ui";

export function useFilteredFeed() {
  const dash = useDashboardStore();
  const ui = useUIStore();

  return computed(() => {
    let items = dash.feedItems as typeof dash.feedItems;

    if (ui.selectedModel !== "all")
      items = items.filter((i) => i.model === ui.selectedModel);
    if (ui.selectedIntents.length > 0)
      items = items.filter((i) => ui.selectedIntents.includes(i.intent));
    if (ui.selectedSeverities.length > 0)
      items = items.filter((i) => ui.selectedSeverities.includes(i.severity));
    if (ui.selectedStatuses.length > 0)
      items = items.filter((i) => ui.selectedStatuses.includes(i.status));
    if (ui.searchQuery.trim()) {
      const q = ui.searchQuery.toLowerCase();
      items = items.filter(
        (i) =>
          i.id.toLowerCase().includes(q) ||
          i.intent.includes(q) ||
          i.model.toLowerCase().includes(q) ||
          i.entities.some((e) => e.toLowerCase().includes(q)) ||
          (i.errorMessage ?? "").toLowerCase().includes(q),
      );
    }
    return items;
  });
}
