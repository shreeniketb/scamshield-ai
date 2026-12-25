"use client";

import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  reportsInsight,
  trendRows,
  variantColor,
  variantLetter,
  variantMarks,
} from "@/lib/campaignView";
import type { Campaign, MutationPoint } from "@/lib/types";

type ReportsAreaChartProps = {
  campaign: Campaign;
  points: MutationPoint[];
};

function hourLabel(start: string, hour: number) {
  const date = new Date(Date.parse(start) + hour * 3_600_000);
  if (Number.isNaN(date.getTime())) return `${hour}h`;
  return date.toLocaleString("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    hour: "numeric",
  });
}

export function ReportsAreaChart({ campaign, points }: ReportsAreaChartProps) {
  const rows = trendRows(campaign);
  const marks = variantMarks(campaign, points);
  const insight = reportsInsight(campaign.variant_names.length);
  const [narrow, setNarrow] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const apply = () => setNarrow(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  if (rows.length === 0) {
    return <EmptyState title="No hourly reports yet" body="When this campaign collects reports, the 72-hour chart will appear here." />;
  }

  const lastHour = rows.length - 1;
  const ticks = [...new Set(narrow ? [0, 24, 48, lastHour] : [0, 12, 24, 36, 48, 60, lastHour])].filter(
    (hour) => hour >= 0 && hour <= lastHour,
  );
  const spoken = `${insight}. ${marks.map((mark) => `${variantLetter(mark.index)} ${mark.name} around hour ${mark.hour}`).join(". ")}`;

  return (
    <div>
      <p className="text-lg font-medium text-ink">{insight}</p>
      <div className="mt-4 h-64" role="img" aria-label={spoken}>
        {mounted ? <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 28, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--line)" vertical={false} />
            <XAxis
              dataKey="hour"
              type="number"
              domain={[0, lastHour]}
              ticks={ticks}
              tickFormatter={(hour) => hourLabel(campaign.first_seen, Number(hour))}
              tickLine={false}
              axisLine={{ stroke: "var(--line)" }}
              tick={{ fill: "var(--muted)", fontSize: narrow ? 11 : 12 }}
            />
            <YAxis
              allowDecimals={false}
              width={36}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted)", fontSize: 12 }}
            />
            <Tooltip
              formatter={(value) => [Number(value).toLocaleString("en-US"), "Reports"]}
              labelFormatter={(hour) => hourLabel(campaign.first_seen, Number(hour))}
            />
            {marks.map((mark) => (
              <ReferenceLine
                key={mark.index}
                x={mark.hour}
                stroke={variantColor(mark.index)}
                strokeDasharray="4 4"
                label={{
                  value: variantLetter(mark.index),
                  fill: variantColor(mark.index),
                  position: "top",
                  fontSize: 13,
                }}
              />
            ))}
            <Area
              type="monotone"
              dataKey="reports"
              name="Reports"
              stroke="#0072B2"
              fill="#0072B2"
              fillOpacity={0.12}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer> : <div className="h-full animate-pulse rounded-[12px] bg-line" />}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {marks.map((mark) => (
          <li key={mark.index} className="inline-flex items-center gap-2">
            <span className="inline-block size-3 rounded-full" style={{ backgroundColor: variantColor(mark.index) }} aria-hidden="true" />
            <span>
              {variantLetter(mark.index)} · {mark.name}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">Dashed lines mark when each wording was first reported. Eastern time. Demo reports.</p>
    </div>
  );
}
