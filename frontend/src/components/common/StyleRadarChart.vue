<template>
  <div class="space-y-4">
    <div v-if="showLegend" class="flex items-center justify-center gap-6">
      <div class="flex items-center gap-2">
        <span class="h-3 w-3 rounded-full" :style="{ background: primaryColor }"></span>
        <span class="text-sm text-ink/70">{{ primaryLabel || '测试结果' }}</span>
      </div>
      <div v-if="secondScores" class="flex items-center gap-2">
        <span class="h-3 w-3 rounded-full" :style="{ background: secondaryColor }"></span>
        <span class="text-sm text-ink/70">{{ secondaryLabel || '对比结果' }}</span>
      </div>
    </div>
    <VChart class="h-72 w-full" :option="option" autoresize />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { RadarChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { TooltipComponent, LegendComponent } from 'echarts/components';
import { DecorStyle } from '../../types';

use([RadarChart, CanvasRenderer, TooltipComponent, LegendComponent]);

const props = withDefaults(defineProps<{
  scores: Record<DecorStyle, number>;
  secondScores?: Record<DecorStyle, number>;
  primaryLabel?: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  showLegend?: boolean;
}>(), {
  primaryColor: '#b86f52',
  secondaryColor: '#6b7280',
  showLegend: true
});

const option = computed(() => {
  const indicators = Object.values(DecorStyle).map((name) => ({ name, max: 100 }));
  const primaryData = {
    value: Object.values(DecorStyle).map((style) => props.scores[style]),
    name: props.primaryLabel || '测试结果',
    areaStyle: { color: hexToRgba(props.primaryColor, 0.28) },
    lineStyle: { color: props.primaryColor, width: 2 },
    itemStyle: { color: props.primaryColor }
  };

  const seriesData: any[] = [primaryData];

  if (props.secondScores) {
    seriesData.push({
      value: Object.values(DecorStyle).map((style) => props.secondScores![style]),
      name: props.secondaryLabel || '对比结果',
      areaStyle: { color: hexToRgba(props.secondaryColor, 0.2) },
      lineStyle: { color: props.secondaryColor, width: 2, type: 'dashed' },
      itemStyle: { color: props.secondaryColor }
    });
  }

  return {
    tooltip: {
      trigger: 'item'
    },
    radar: {
      indicator: indicators,
      splitLine: { lineStyle: { color: '#d9d0c3' } },
      splitArea: {
        areaStyle: {
          color: ['rgba(255,255,255,0.3)', 'rgba(217,208,195,0.1)']
        }
      },
      axisName: {
        color: '#3d3d3d',
        fontSize: 12
      }
    },
    series: [{
      type: 'radar',
      data: seriesData
    }]
  };
});

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
</script>
