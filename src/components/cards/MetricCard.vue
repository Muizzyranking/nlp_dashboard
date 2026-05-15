<template>
  <div class="card p-4 flex flex-col gap-2 relative overflow-hidden group">
    <div
      class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-xl"
      :style="{ background: `radial-gradient(circle at 0% 0%, ${glowColor}18 0%, transparent 60%)` }"
    />

    <div class="flex items-start justify-between">
      <div class="flex items-center gap-2">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-lg"
          :style="{ background: `${iconColor}18` }"
        >
          <component :is="iconComponent" class="h-4 w-4" :style="{ color: iconColor }" />
        </div>
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">{{ label }}</span>
      </div>

      <div v-if="trend !== undefined" class="flex items-center gap-0.5 text-xs font-medium"
        :class="trendPositive ? 'text-emerald-500' : 'text-rose-500'">
        <svg class="h-3 w-3" :class="trendPositive ? '' : 'rotate-180'" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <polyline points="18 15 12 9 6 15"/>
        </svg>
        {{ Math.abs(trend).toFixed(1) }}%
      </div>
    </div>

    <div class="flex items-baseline gap-1.5">
      <span
        class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-mono transition-all duration-300"
        :key="displayValue"
      >{{ displayValue }}</span>
      <span v-if="unit" class="text-xs text-slate-400 dark:text-slate-500 font-medium">{{ unit }}</span>
    </div>

    <div v-if="subLabel" class="text-xs text-slate-400 dark:text-slate-500">
      {{ subLabel }}
    </div>

    <div v-if="barValue !== undefined" class="mt-1">
      <div class="h-1 w-full rounded-full bg-slate-100 dark:bg-surface-700 overflow-hidden">
        <div
          class="h-1 rounded-full transition-all duration-700 ease-out"
          :style="{ width: `${Math.min(100, barValue)}%`, background: iconColor }"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h } from 'vue'

const props = defineProps<{
  label: string
  displayValue: string | number
  unit?: string
  subLabel?: string
  icon: 'latency' | 'tokens' | 'requests' | 'errors' | 'queue' | 'cpu' | 'memory' | 'uptime'
  trend?: number
  trendPositive?: boolean
  barValue?: number
}>()

const iconColor = computed(() => {
  const map: Record<string, string> = {
    latency:  '#f59e0b',
    tokens:   '#14b8a6',
    requests: '#7c5bf6',
    errors:   '#f43f5e',
    queue:    '#0ea5e9',
    cpu:      '#8b5cf6',
    memory:   '#f97316',
    uptime:   '#10b981',
  }
  return map[props.icon] ?? '#7c5bf6'
})

const glowColor = computed(() => iconColor.value)

const iconComponent = computed(() => {
  const icons: Record<string, any> = {
    latency: defineComponent({
      render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
        h('circle', { cx: '12', cy: '12', r: '10' }),
        h('polyline', { points: '12 6 12 12 16 14' }),
      ]),
    }),
    tokens: defineComponent({
      render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
        h('path', { d: 'M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z' }),
        h('polyline', { points: '13 2 13 9 20 9' }),
      ]),
    }),
    requests: defineComponent({
      render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
        h('polyline', { points: '22 12 18 12 15 21 9 3 6 12 2 12' }),
      ]),
    }),
    errors: defineComponent({
      render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
        h('path', { d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z' }),
        h('line', { x1: '12', y1: '9', x2: '12', y2: '13' }),
        h('line', { x1: '12', y1: '17', x2: '12.01', y2: '17' }),
      ]),
    }),
    queue: defineComponent({
      render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
        h('line', { x1: '8', y1: '6', x2: '21', y2: '6' }),
        h('line', { x1: '8', y1: '12', x2: '21', y2: '12' }),
        h('line', { x1: '8', y1: '18', x2: '21', y2: '18' }),
        h('line', { x1: '3', y1: '6', x2: '3.01', y2: '6' }),
        h('line', { x1: '3', y1: '12', x2: '3.01', y2: '12' }),
        h('line', { x1: '3', y1: '18', x2: '3.01', y2: '18' }),
      ]),
    }),
    cpu: defineComponent({
      render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
        h('rect', { x: '4', y: '4', width: '16', height: '16', rx: '2', ry: '2' }),
        h('rect', { x: '9', y: '9', width: '6', height: '6' }),
        h('line', { x1: '9', y1: '1', x2: '9', y2: '4' }),
        h('line', { x1: '15', y1: '1', x2: '15', y2: '4' }),
        h('line', { x1: '9', y1: '20', x2: '9', y2: '23' }),
        h('line', { x1: '15', y1: '20', x2: '15', y2: '23' }),
      ]),
    }),
    memory: defineComponent({
      render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
        h('ellipse', { cx: '12', cy: '5', rx: '9', ry: '3' }),
        h('path', { d: 'M21 12c0 1.66-4 3-9 3s-9-1.34-9-3' }),
        h('path', { d: 'M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5' }),
      ]),
    }),
    uptime: defineComponent({
      render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
        h('path', { d: 'M22 11.08V12a10 10 0 1 1-5.93-9.14' }),
        h('polyline', { points: '22 4 12 14.01 9 11.01' }),
      ]),
    }),
  }
  return icons[props.icon] ?? icons.requests
})
</script>
