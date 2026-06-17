<template>
  <section class="space-y-7">
    <div>
      <p class="text-sm font-semibold uppercase tracking-[0.25em] text-clay">Profile</p>
      <h1 class="page-title mt-3">个人风格档案</h1>
    </div>

    <template v-if="profile.profile">
      <div v-if="!isComparing" class="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div class="bg-paper p-8 ring-1 ring-ink/10">
          <p class="text-sm text-ink/60">最近测试</p>
          <h2 class="font-display text-5xl text-ink">{{ profile.profile.primaryStyle }}</h2>
          <p class="mt-4 text-ink/70">{{ styleDescriptions[profile.profile.primaryStyle] }}</p>
          <p class="mt-2 text-sm text-ink/50">{{ formatFullDate(profile.profile.testedAt) }}</p>
        </div>
        <StyleRadarChart
          :scores="profile.profile.scores"
          primary-label="最近测试"
          :show-legend="false"
        />
      </div>

      <div v-if="profile.history.length >= 2" class="flex justify-end">
        <button
          class="inline-flex items-center gap-2 bg-clay px-5 py-3 font-semibold text-paper transition-opacity hover:opacity-90"
          @click="isComparing = !isComparing"
        >
          <svg v-if="!isComparing" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <svg v-else class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          {{ isComparing ? '退出对比' : '对比历史记录' }}
        </button>
      </div>

      <template v-if="isComparing">
        <ComparisonSelector
          :history="profile.history"
          :selected-earlier="selectedEarlier"
          :selected-later="selectedLater"
          @select-earlier="selectedEarlier = $event"
          @select-later="selectedLater = $event"
          @clear="clearSelection"
        />

        <div v-if="comparisonResult" class="space-y-6">
          <div class="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div class="bg-paper p-6 ring-1 ring-ink/10">
              <div class="flex items-center gap-2 mb-3">
                <span class="h-3 w-3 rounded-full" style="background: #6b7280"></span>
                <p class="text-sm font-semibold text-ink/60">较早记录</p>
              </div>
              <h3 class="font-display text-2xl text-ink">{{ selectedEarlier!.primaryStyle }}</h3>
              <p class="mt-2 text-sm text-ink/50">{{ formatShortDate(selectedEarlier!.testedAt) }}</p>
            </div>
            <div class="bg-paper p-6 ring-1 ring-ink/10">
              <div class="flex items-center gap-2 mb-3">
                <span class="h-3 w-3 rounded-full" style="background: #b86f52"></span>
                <p class="text-sm font-semibold text-ink/60">较新记录</p>
              </div>
              <h3 class="font-display text-2xl text-ink">{{ selectedLater!.primaryStyle }}</h3>
              <p class="mt-2 text-sm text-ink/50">{{ formatShortDate(selectedLater!.testedAt) }}</p>
            </div>
          </div>

          <div class="bg-paper p-6 ring-1 ring-ink/10">
            <StyleRadarChart
              :scores="selectedLater!.scores"
              :second-scores="selectedEarlier!.scores"
              primary-label="较新记录"
              secondary-label="较早记录"
              primary-color="#b86f52"
              secondary-color="#6b7280"
            />
          </div>

          <ComparisonResult :result="comparisonResult" />
        </div>
      </template>

      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-2xl text-ink">历史测试记录</h2>
          <span class="text-sm text-ink/50">共 {{ profile.history.length }} 条</span>
        </div>

        <div v-if="profile.history.length > 0" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <ProfileHistoryCard
            v-for="(record, index) in profile.history"
            :key="record.testedAt"
            :profile="record"
            :is-latest="index === 0"
            :is-selected="isSelected(record)"
            :selectable="isComparing"
            @click="handleRecordClick(record)"
          />
        </div>
        <EmptyState v-else text="还没有历史测试记录" />
      </div>
    </template>

    <EmptyState v-else text="完成一次风格测试后，这里会出现你的长期偏好档案" />

    <div class="grid gap-4 lg:grid-cols-3">
      <MoodBoardCard v-for="board in boards.boards" :key="board.id" :board="board" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import EmptyState from '../components/common/EmptyState.vue';
import MoodBoardCard from '../components/common/MoodBoardCard.vue';
import StyleRadarChart from '../components/common/StyleRadarChart.vue';
import ProfileHistoryCard from '../components/common/ProfileHistoryCard.vue';
import ComparisonSelector from '../components/common/ComparisonSelector.vue';
import ComparisonResult from '../components/common/ComparisonResult.vue';
import { styleDescriptions } from '../constants/styleDescriptions';
import { useMoodboardStore } from '../stores/moodboardStore';
import { useProfileStore } from '../stores/profileStore';
import { formatFullDate, formatShortDate } from '../utils/dateFormat';
import { compareProfiles, type ComparisonResult as ComparisonResultType } from '../utils/styleComparison';
import { StyleProfile } from '../types';

const profile = useProfileStore();
const boards = useMoodboardStore();

const isComparing = ref(false);
const selectedEarlier = ref<StyleProfile | null>(null);
const selectedLater = ref<StyleProfile | null>(null);

const comparisonResult = computed<ComparisonResultType | null>(() => {
  if (!selectedEarlier.value || !selectedLater.value) return null;

  const earlierDate = new Date(selectedEarlier.value.testedAt);
  const laterDate = new Date(selectedLater.value.testedAt);

  if (earlierDate > laterDate) {
    return compareProfiles(selectedLater.value, selectedEarlier.value);
  }
  return compareProfiles(selectedEarlier.value, selectedLater.value);
});

function isSelected(record: StyleProfile): boolean {
  return selectedEarlier.value?.testedAt === record.testedAt ||
         selectedLater.value?.testedAt === record.testedAt;
}

function handleRecordClick(record: StyleProfile) {
  if (!isComparing.value) return;

  if (!selectedEarlier.value) {
    selectedEarlier.value = record;
  } else if (!selectedLater.value && selectedEarlier.value.testedAt !== record.testedAt) {
    selectedLater.value = record;
  } else if (selectedEarlier.value.testedAt === record.testedAt) {
    selectedEarlier.value = selectedLater.value;
    selectedLater.value = null;
  } else if (selectedLater.value && selectedLater.value.testedAt === record.testedAt) {
    selectedLater.value = null;
  } else {
    selectedEarlier.value = record;
    selectedLater.value = null;
  }
}

function clearSelection() {
  selectedEarlier.value = null;
  selectedLater.value = null;
}

onMounted(async () => {
  await profile.loadProfile();
  await boards.load();
});
</script>
