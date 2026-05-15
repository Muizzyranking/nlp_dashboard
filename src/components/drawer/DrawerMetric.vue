<template>
  <div
    class="rounded-xl border dark:border-surface-700 bg-slate-50 dark:bg-surface-800 px-3 py-2.5"
  >
    <div class="flex items-center gap-1.5 mb-1">
      <span class="text-base">{{ icon }}</span>
      <span class="text-xs text-slate-400 dark:text-slate-500">{{
        label
      }}</span>
    </div>
    <div
      class="text-sm font-bold truncate"
      :class="mono ? 'font-mono' : ''"
      :style="{ color }"
    >
      {{ value }}
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string;
  value: string;
  color: string;
  icon: string;
  mono?: boolean;
}>();
</script>
