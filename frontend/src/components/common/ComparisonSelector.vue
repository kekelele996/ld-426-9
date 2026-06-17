<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h3 class="font-display text-xl text-ink">对比偏好变化</h3>
      <button
        v-if="selectedCount > 0"
        class="text-sm text-ink/50 hover:text-ink/70 transition-colors"
        @click="$emit('clear')"
      >
        清除选择
      </button>
    </div>

    <div class="bg-paper/50 p-4 ring-1 ring-ink/10">
      <div class="flex items-center gap-4">
        <div class="flex-1 space-y-2">
          <label class="text-sm text-ink/60">选择较早的记录</label>
          <select
            class="w-full rounded-none border-0 bg-paper px-3 py-2 text-ink ring-1 ring-ink/20 focus:ring-2 focus:ring-clay"
            :value="selectedEarlier?.testedAt || ''"
            @change="handleEarlierChange($event)"
          >
            <option value="" disabled>请选择...</option>
            <option
              v-for="profile in sortedHistory"
              :key="profile.testedAt"
              :value="profile.testedAt"
              :disabled="selectedLater?.testedAt === profile.testedAt"
            >
              {{ formatShortDate(profile.testedAt) }} - {{ profile.primaryStyle }}
            </option>
          </select>
        </div>

        <div class="flex h-8 items-center pt-5">
          <svg class="h-5 w-5 text-ink/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </div>

        <div class="flex-1 space-y-2">
          <label class="text-sm text-ink/60">选择较新的记录</label>
          <select
            class="w-full rounded-none border-0 bg-paper px-3 py-2 text-ink ring-1 ring-ink/20 focus:ring-2 focus:ring-clay"
            :value="selectedLater?.testedAt || ''"
            @change="handleLaterChange($event)"
          >
            <option value="" disabled>请选择...</option>
            <option
              v-for="profile in sortedHistory"
              :key="profile.testedAt"
              :value="profile.testedAt"
              :disabled="selectedEarlier?.testedAt === profile.testedAt"
            >
              {{ formatShortDate(profile.testedAt) }} - {{ profile.primaryStyle }}
            </option>
          </select>
        </div>
      </div>

      <p v-if="selectedCount === 1" class="mt-3 text-sm text-clay">
        请再选择一条记录进行对比
      </p>
    </div>

    <p class="text-sm text-ink/50">
      共 {{ history.length }} 条历史记录
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatShortDate } from '../../utils/dateFormat';
import { StyleProfile } from '../../types';

const props = defineProps<{
  history: StyleProfile[];
  selectedEarlier: StyleProfile | null;
  selectedLater: StyleProfile | null;
}>();

const emit = defineEmits<{
  (e: 'selectEarlier', profile: StyleProfile | null): void;
  (e: 'selectLater', profile: StyleProfile | null): void;
  (e: 'clear'): void;
}>();

const sortedHistory = computed(() => {
  return [...props.history].sort((a, b) => new Date(a.testedAt).getTime() - new Date(b.testedAt).getTime());
});

const selectedCount = computed(() => {
  return (props.selectedEarlier ? 1 : 0) + (props.selectedLater ? 1 : 0);
});

function handleEarlierChange(event: Event) {
  const target = event.target as HTMLSelectElement;
  const testedAt = target.value;
  if (testedAt) {
    const profile = props.history.find(p => p.testedAt === testedAt);
    emit('selectEarlier', profile || null);
  } else {
    emit('selectEarlier', null);
  }
}

function handleLaterChange(event: Event) {
  const target = event.target as HTMLSelectElement;
  const testedAt = target.value;
  if (testedAt) {
    const profile = props.history.find(p => p.testedAt === testedAt);
    emit('selectLater', profile || null);
  } else {
    emit('selectLater', null);
  }
}
</script>
