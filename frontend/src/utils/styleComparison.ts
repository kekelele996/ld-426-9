import { DecorStyle, StyleProfile } from '../types';

export interface StyleDifference {
  style: DecorStyle;
  earlier: number;
  later: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
}

export interface ComparisonResult {
  differences: StyleDifference[];
  biggestIncrease: StyleDifference | null;
  biggestDecrease: StyleDifference | null;
  mostStable: StyleDifference | null;
  primaryStyleChanged: boolean;
  oldPrimaryStyle: DecorStyle;
  newPrimaryStyle: DecorStyle;
  summary: string;
}

export function compareProfiles(earlier: StyleProfile, later: StyleProfile): ComparisonResult {
  const differences: StyleDifference[] = [];

  for (const style of Object.values(DecorStyle)) {
    const earlierScore = earlier.scores[style];
    const laterScore = later.scores[style];
    const change = laterScore - earlierScore;
    const changePercent = earlierScore > 0 ? Math.round((change / earlierScore) * 100) : 0;

    let trend: 'up' | 'down' | 'stable';
    if (Math.abs(change) < 5) {
      trend = 'stable';
    } else if (change > 0) {
      trend = 'up';
    } else {
      trend = 'down';
    }

    differences.push({
      style,
      earlier: earlierScore,
      later: laterScore,
      change,
      changePercent,
      trend
    });
  }

  const sortedByChange = [...differences].sort((a, b) => b.change - a.change);
  const biggestIncrease = sortedByChange.find(d => d.trend === 'up') || null;
  const biggestDecrease = [...sortedByChange].reverse().find(d => d.trend === 'down') || null;
  const mostStable = [...differences].sort((a, b) => Math.abs(a.change) - Math.abs(b.change))[0];

  const primaryStyleChanged = earlier.primaryStyle !== later.primaryStyle;

  let summary = '';
  if (primaryStyleChanged) {
    summary = `主风格从「${earlier.primaryStyle}」转变为「${later.primaryStyle}」。`;
  } else {
    summary = `主风格「${later.primaryStyle}」保持稳定。`;
  }

  if (biggestIncrease) {
    summary += ` 对「${biggestIncrease.style}」的偏好提升最明显（+${biggestIncrease.change}%）。`;
  }
  if (biggestDecrease) {
    summary += ` 对「${biggestDecrease.style}」的偏好有所下降（${biggestDecrease.change}%）。`;
  }

  return {
    differences,
    biggestIncrease,
    biggestDecrease,
    mostStable,
    primaryStyleChanged,
    oldPrimaryStyle: earlier.primaryStyle,
    newPrimaryStyle: later.primaryStyle,
    summary
  };
}
