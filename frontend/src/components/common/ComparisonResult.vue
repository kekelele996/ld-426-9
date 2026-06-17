<template>
  <div class="space-y-6">
    <div class="bg-paper p-6 ring-1 ring-ink/10">
      <h4 class="font-display text-lg text-ink mb-3">偏好变化总结</h4>
      <p class="text-ink/80 leading-relaxed">{{ result.summary }}</p>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div v-if="result.biggestIncrease" class="bg-moss/5 p-4 ring-1 ring-moss/20">
        <div class="flex items-center gap-2 mb-2">
          <svg class="h-5 w-5 text-moss" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
          <span class="text-sm font-semibold text-moss">提升最大</span>
        </div>
        <p class="font-display text-xl text-ink">{{ result.biggestIncrease.style }}</p>
        <p class="text-sm text-moss">+{{ result.biggestIncrease.change }}%</p>
      </div>

      <div v-if="result.biggestDecrease" class="bg-clay/5 p-4 ring-1 ring-clay/20">
        <div class="flex items-center gap-2 mb-2">
          <svg class="h-5 w-5 text-clay" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" />
          </svg>
          <span class="text-sm font-semibold text-clay">下降最多</span>
        </div>
        <p class="font-display text-xl text-ink">{{ result.biggestDecrease.style }}</p>
        <p class="text-sm text-clay">{{ result.biggestDecrease.change }}%</p>
      </div>

      <div v-if="result.mostStable" class="bg-ink/5 p-4 ring-1 ring-ink/10">
        <div class="flex items-center gap-2 mb-2">
          <svg class="h-5 w-5 text-ink/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span class="text-sm font-semibold text-ink/60">最稳定</span>
        </div>
        <p class="font-display text-xl text-ink">{{ result.mostStable.style }}</p>
        <p class="text-sm text-ink/50">变化 {{ result.mostStable.change > 0 ? '+' : '' }}{{ result.mostStable.change }}%</p>
      </div>
    </div>

    <div class="bg-paper ring-1 ring-ink/10">
      <div class="p-4 border-b border-ink/10">
        <h4 class="font-display text-lg text-ink">详细变化</h4>
      </div>
      <div class="divide-y divide-ink/5">
        <div
          v-for="diff in sortedDifferences"
          :key="diff.style"
          class="flex items-center justify-between p-4"
        >
          <div class="flex items-center gap-3">
            <StyleTag :style-name="diff.style" />
            <div class="text-sm text-ink/50">
              <span>{{ diff.earlier }}%</span>
              <span class="mx-2">→</span>
              <span>{{ diff.later }}%</span>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span
              :class="[
                'text-sm font-semibold',
                diff.trend === 'up' ? 'text-moss' : diff.trend === 'down' ? 'text-clay' : 'text-ink/50'
              ]"
            >
              {{ diff.change > 0 ? '+' : '' }}{{ diff.change }}%
            </span>
            <svg
              v-if="diff.trend === 'up'"
              class="h-4 w-4 text-moss"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
            </svg>
            <svg
              v-else-if="diff.trend === 'down'"
              class="h-4 w-4 text-clay"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
            <svg
              v-else
              class="h-4 w-4 text-ink/40"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import StyleTag from './StyleTag.vue';
import type { ComparisonResult } from '../../utils/styleComparison';

const props = defineProps<{
  result: ComparisonResult;
}>();

const sortedDifferences = computed(() => {
  return [...props.result.differences].sort((a, b) => b.change - a.change);
});
</script>
