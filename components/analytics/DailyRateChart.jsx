'use client';

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EmptyChart, Panel } from '@/components/analytics/Panel';
import { useChartStyles } from '@/hooks/useThemeColors';

const percentLabel = (value) => `${value}%`;

export default function DailyRateChart({ trend, monthLabel, monthName, className }) {
  const { colors, axisTick, tooltip } = useChartStyles();

  return (
    <Panel
      title="Daily attendance rate"
      description={`${monthLabel} · ${trend.length} class dates`}
      className={className}
    >
      {trend.length ? (
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={colors.grid} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={axisTick} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={axisTick} tickFormatter={percentLabel} />
              <Tooltip
                contentStyle={tooltip}
                formatter={(value) => [percentLabel(value), 'Attendance']}
                labelFormatter={(label) => `${monthName} ${label}`}
              />
              <Line
                type="monotone"
                dataKey="attendancePercent"
                name="Attendance"
                stroke={colors.chart1}
                strokeWidth={2}
                dot={{ r: 2.5, fill: colors.chart1, strokeWidth: 0 }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyChart>No attendance recorded in {monthLabel}.</EmptyChart>
      )}
    </Panel>
  );
}
