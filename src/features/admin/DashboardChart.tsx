'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

export interface DashboardChartDatum {
  kepengurusan: string;
  tahun: string;
  anggota: number;
  isCurrent?: boolean;
}

interface DashboardChartProps {
  data: DashboardChartDatum[];
}

const chartConfig = {
  anggota: {
    label: 'Anggota',
    color: '#102F41',
  },
} satisfies ChartConfig;

export function DashboardChart({ data }: DashboardChartProps) {
  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">
            Jumlah Anggota per Kabinet
          </h2>
          <p className="text-xs text-gray-500">
            Diurutkan berdasarkan tahun kerja kepengurusan
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-gray-600">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#FFB024]" />
            Kabinet Aktif
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#102F41]" />
            Kabinet Sebelumnya
          </span>
        </div>
      </div>

      <ChartContainer config={chartConfig} className="h-[320px] w-full">
        <BarChart
          accessibilityLayer
          data={data}
          margin={{ top: 24, right: 12, left: -12, bottom: 8 }}
        >
          <defs>
            <linearGradient id="anggotaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#102F41" />
              <stop offset="100%" stopColor="#102F41" stopOpacity={0.35} />
            </linearGradient>
            <linearGradient
              id="currentCabinetGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#FFB024" />
              <stop offset="100%" stopColor="#FFB024" stopOpacity={0.45} />
            </linearGradient>
          </defs>

          <CartesianGrid vertical={false} stroke="#E5E7EB" />

          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tick={{ fontSize: 12, fill: '#6B7280' }}
          />

          <XAxis
            dataKey="kepengurusan"
            interval={0}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            height={48}
            tick={(props: any) => {
              const { x, y, payload } = props;
              const entry = data.find(
                (d) => d.kepengurusan === payload?.value,
              );
              return (
                <g transform={`translate(${x},${y})`}>
                  <text
                    x={0}
                    y={0}
                    dy={12}
                    textAnchor="middle"
                    fill={entry?.isCurrent ? '#B45309' : '#374151'}
                    fontSize={12}
                    fontWeight={entry?.isCurrent ? 600 : 500}
                  >
                    {payload?.value}
                  </text>
                  {entry?.tahun && (
                    <text
                      x={0}
                      y={0}
                      dy={28}
                      textAnchor="middle"
                      fill="#9CA3AF"
                      fontSize={11}
                    >
                      {entry.tahun}
                    </text>
                  )}
                </g>
              );
            }}
          />

          <ChartTooltip content={<ChartTooltipContent />} />

          <Bar dataKey="anggota" maxBarSize={140} radius={[6, 6, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell
                key={idx}
                fill={
                  entry.isCurrent
                    ? 'url(#currentCabinetGradient)'
                    : 'url(#anggotaGradient)'
                }
              />
            ))}
            <LabelList
              dataKey="anggota"
              position="top"
              offset={8}
              className="fill-gray-700 text-xs font-semibold"
            />
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}
