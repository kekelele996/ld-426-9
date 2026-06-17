<template>
  <article
    class="relative cursor-pointer overflow-hidden bg-paper ring-1 transition-all duration-200 hover:shadow-md"
    :class="[
      isSelected ? 'ring-2 ring-clay' : 'ring-ink/10',
      selectable ? 'hover:ring-clay/50' : ''
    ]"
    @click="handleClick"
  >
    <div v-if="isSelected" class="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-clay">
      <svg class="h-4 w-4 text-paper" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
    </div>
    <div v-if="isLatest" class="absolute left-3 top-3 bg-moss px-2 py-0.5 text-xs font-semibold text-paper">
      最新
    </div>
    <div class="space-y-3 p-5">
      <div class="flex items-start justify-between">
        <div>
          <h3 class="font-display text-xl text-ink">{{ profile.primaryStyle }}</h3>
          <p class="text-sm text-ink/50">{{ formatDate(profile.testedAt) }}</p>
        </div>
        <div class="flex gap-1">
          <span class="text-xs text-ink/50">次风格</span>
          <StyleTag :style-name="profile.secondaryStyle" />
        </div>
      </div>
      <p class="text-sm text-ink/70 line-clamp-2">{{ styleDescriptions[profile.primaryStyle] }}</p>
      <div class="flex flex-wrap gap-1">
        <span
          v-for="(score, style) in topScores"
          :key="style"
          class="bg-ink/5 px-2 py-0.5 text-xs text-ink/70"
        >
          {{ style }}: {{ score }}%
        </span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import StyleTag from './StyleTag.vue';
import { styleDescriptions } from '../../constants/styleDescriptions';
import { formatDate } from '../../utils/dateFormat';
import { DecorStyle, StyleProfile } from '../../types';

const props = withDefaults(defineProps<{
  profile: StyleProfile;
  isLatest?: boolean;
  isSelected?: boolean;
  selectable?: boolean;
}>(), {
  isLatest: false,
  isSelected: false,
  selectable: false
});

const emit = defineEmits<{
  (e: 'select', profile: StyleProfile): void;
  (e: 'click', profile: StyleProfile): void;
}>();

const topScores = computed(() => {
  const entries = Object.entries(props.profile.scores) as [DecorStyle, number][];
  return Object.fromEntries(
    entries.sort((a, b) => b[1] - a[1]).slice(0, 3)
  );
});

function handleClick() {
  if (props.selectable) {
    emit('select', props.profile);
  }
  emit('click', props.profile);
}
</script>
