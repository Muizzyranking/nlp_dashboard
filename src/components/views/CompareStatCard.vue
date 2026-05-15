<template>
  <div class="card p-3">
    <div class="text-xs text-slate-500 dark:text-slate-400 mb-2">
      {{ label }}
    </div>
    <div class="space-y-1.5">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5">
          <span class="h-2 w-2 rounded-full bg-brand-500" />
          <span
            class="text-xs text-slate-500 dark:text-slate-400 truncate max-w-20"
            >{{ shortLabel(leftLabel) }}</span
          >
        </div>
        <span
          class="text-sm font-mono font-bold"
          :class="leftWins ? 'text-emerald-500' : 'text-rose-500'"
        >
          {{ leftValue }}{{ unit }}
        </span>
      </div>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5">
          <span class="h-2 w-2 rounded-full bg-teal-500" />
          <span
            class="text-xs text-slate-500 dark:text-slate-400 truncate max-w-20"
            >{{ shortLabel(rightLabel) }}</span
          >
        </div>
        <span
          class="text-sm font-mono font-bold"
          :class="rightWins ? 'text-emerald-500' : 'text-rose-500'"
        >
          {{ rightValue }}{{ unit }}
        </span>
      </div>
    </div>
    <!-- Bar comparison -->
    <div class="mt-2 space-y-1">
      <div
        class="h-1.5 w-full rounded-full bg-slate-100 dark:bg-surface-700 overflow-hidden"
      >
        <div
          class="h-1.5 rounded-full bg-brand-500 transition-all duration-700"
          :style="{ width: `${leftPct}%` }"
        />
      </div>
      <div
        class="h-1.5 w-full rounded-full bg-slate-100 dark:bg-surface-700 overflow-hidden"
      >
        <div
          class="h-1.5 rounded-full bg-teal-500 transition-all duration-700"
          :style="{ width: `${rightPct}%` }"
        />
      </div>
    </div>
    <div
      class="mt-1.5 text-xs font-medium"
      :class="leftWins ? 'text-brand-500' : 'text-teal-500'"
    >
      {{ winnerLabel }} wins by {{ diffPct }}%
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  label: string;
  unit: string;
  lowerIsBetter: boolean;
  leftValue: number;
  rightValue: number;
  leftLabel: string;
  rightLabel: string;
}>();

const shortLabel = (s: string) => s.split("-").slice(-1)[0] ?? s;

const leftWins = computed(() =>
  props.lowerIsBetter
    ? props.leftValue <= props.rightValue
    : props.leftValue >= props.rightValue,
);
const rightWins = computed(() => !leftWins.value);

const maxVal = computed(() => Math.max(props.leftValue, props.rightValue) || 1);
const leftPct = computed(() => (props.leftValue / maxVal.value) * 100);
const rightPct = computed(() => (props.rightValue / maxVal.value) * 100);

const diffPct = computed(() => {
  const diff = Math.abs(props.leftValue - props.rightValue);
  const base = Math.max(props.leftValue, props.rightValue) || 1;
  return ((diff / base) * 100).toFixed(1);
});

const winnerLabel = computed(() =>
  leftWins.value ? shortLabel(props.leftLabel) : shortLabel(props.rightLabel),
);
</script>
