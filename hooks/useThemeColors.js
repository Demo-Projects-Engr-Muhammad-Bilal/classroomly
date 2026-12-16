'use client';

import { useEffect, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';

const FALLBACK_COLORS = {
  chart1: '#d87f9e',
  chart2: '#8bbfc2',
  grid: '#e9e7e3',
  muted: '#77746e',
  popover: '#ffffff',
  border: '#e5e5e5',
  foreground: '#333333',
};

const TOKENS = {
  chart1: 'chart-1',
  chart2: 'chart-2',
  grid: 'chart-grid',
  muted: 'muted-foreground',
  popover: 'popover',
  border: 'border',
  foreground: 'foreground',
};

export function useThemeColors() {
  const { theme } = useTheme();
  const [colors, setColors] = useState(FALLBACK_COLORS);

  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    setColors(
      Object.fromEntries(
        Object.entries(TOKENS).map(([key, token]) => [key, `oklch(${style.getPropertyValue(`--${token}`).trim()})`]),
      ),
    );
  }, [theme]);

  return colors;
}

export function useChartStyles() {
  const colors = useThemeColors();
  return {
    colors,
    axisTick: { fontSize: 12, fill: colors.muted },
    tooltip: {
      backgroundColor: colors.popover,
      border: `1px solid ${colors.border}`,
      borderRadius: 8,
      color: colors.foreground,
      fontSize: 12,
    },
  };
}
