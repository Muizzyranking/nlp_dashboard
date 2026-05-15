<template>
  <div v-if="ui.hasActiveFilters" class="flex items-center gap-1.5 flex-wrap">
    <span class="badge badge-neutral text-xs">Filtered</span>
    <span v-if="ui.selectedModel !== 'all'" class="badge badge-info text-xs">{{
      ui.selectedModel
    }}</span>
    <span
      v-for="s in ui.selectedSeverities"
      :key="s"
      class="badge badge-warning text-xs"
      >{{ s }}</span
    >
    <span
      v-for="i in ui.selectedIntents"
      :key="i"
      class="badge badge-info text-xs"
      >{{ intentCode(i) }}</span
    >
    <button
      @click="ui.clearFilters()"
      class="text-xs text-rose-500 hover:text-rose-600 font-medium transition-colors ml-1"
    >
      ✕ clear
    </button>
  </div>
</template>

<script setup lang="ts">
import { useUIStore } from "@/stores/ui";
import type { IntentLabel } from "@/types";

const ui = useUIStore();

const intentCode = (i: IntentLabel): string =>
  ({
    question_answering: "QA",
    summarization: "SUM",
    sentiment_analysis: "SA",
    translation: "TRN",
    code_generation: "CG",
    classification: "CLS",
    entity_extraction: "NER",
    conversation: "CON",
  })[i];
</script>
