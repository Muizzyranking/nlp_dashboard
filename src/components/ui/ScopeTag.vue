<template>
  <span
    class="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-surface-700 px-2 py-0.5 text-xs text-slate-500 dark:text-slate-400 font-medium flex-shrink-0"
  >
    <svg
      class="h-2.5 w-2.5"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="3" />
      <path
        d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"
      />
    </svg>
    {{ label }}
  </span>
</template>

<script setup lang="ts">
defineProps<{ label: string }>();
</script>
