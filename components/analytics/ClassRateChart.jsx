'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EmptyChart, Panel } from '@/components/analytics/Panel';
import { useChartStyles } from '@/hooks/useThemeColors';

const percentLabel = (value) => `${value}%`;

export default function ClassRateChart({ classes }) {
  const { colors, axisTick, tooltip } = useChartStyles();

  return (
    <Panel title="Attendance by class" description="Overall rate across all recorded dates">
      {classes.length ? (
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={classes} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={colors.grid} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={axisTick} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={axisTick} tickFormatter={percentLabel} />
              <Tooltip
                cursor={{ fill: colors.grid }}
                contentStyle={tooltip}
                formatter={(value) => [percentLabel(value), 'Attendance']}
              />
              <Bar
                dataKey="attendancePercent"
                name="Attendance rate"
                fill={colors.chart2}
                radius={[4, 4, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyChart>Add students to classes to compare them.</EmptyChart>
      )}
    </Panel>
  );
}
