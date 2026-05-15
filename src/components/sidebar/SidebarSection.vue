<template>
  <div class="px-2">
    <div v-if="!collapsed" class="mb-1 px-2 flex items-center gap-2">
      <span
        class="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500"
        >{{ label }}</span
      >
      <div class="flex-1 h-px bg-slate-100 dark:bg-surface-700" />
    </div>
    <div v-else class="mb-1 flex justify-center">
      <div class="h-px w-6 bg-slate-200 dark:bg-surface-700" />
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; collapsed: boolean }>();
</script>
