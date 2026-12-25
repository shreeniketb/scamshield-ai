"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { TextDiff } from "@/components/community/TextDiff";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  centroid,
  convexHull,
  shortVariantName,
  variantColor,
  variantLetter,
  variantSummaries,
} from "@/lib/campaignView";
import { formatEastern } from "@/lib/time";
import type { MutationPoint } from "@/lib/types";

const VIEW_W = 640;
const VIEW_H = 440;
const PAD = 52;
const PLAY_MS = 8000;

type MutationMapProps = {
  points: MutationPoint[];
  variantNames: string[];
};

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function MutationMap({ points, variantNames }: MutationMapProps) {
  const ordered = useMemo(
    () => [...points].sort((a, b) => Date.parse(a.first_seen) - Date.parse(b.first_seen)),
    [points],
  );
  const summaries = useMemo(() => variantSummaries(ordered, variantNames), [ordered, variantNames]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const indexRef = useRef(0);
  indexRef.current = index;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(media.matches);
      if (media.matches) setIndex(ordered.length);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [ordered.length]);

  useEffect(() => {
    if (!playing) return;
    if (reduced || ordered.length === 0) {
      setIndex(ordered.length);
      setPlaying(false);
      return;
    }
    const stepMs = Math.max(40, Math.round(PLAY_MS / ordered.length));
    const timer = window.setInterval(() => {
      if (indexRef.current >= ordered.length) {
        setPlaying(false);
        return;
      }
      setIndex(indexRef.current + 1);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [playing, reduced, ordered.length]);

  if (ordered.length === 0) {
    return (
      <EmptyState
        title="No messages to map yet"
        body="When people report this scam, each message appears here as its own dot."
      />
    );
  }

  const xs = ordered.map((point) => point.x);
  const ys = ordered.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(0.001, maxX - minX);
  const spanY = Math.max(0.001, maxY - minY);

  function project(x: number, y: number) {
    return {
      sx: PAD + ((x - minX) / spanX) * (VIEW_W - PAD * 2),
      sy: VIEW_H - PAD - ((y - minY) / spanY) * (VIEW_H - PAD * 2),
    };
  }

  const visible = ordered.slice(0, index);
  const activeIndex = hover ?? selected;
  const active = activeIndex !== null ? ordered[activeIndex] : null;
  const selectedPoint = selected !== null ? ordered[selected] : null;
  const selectedSummary = selectedPoint ? summaries[selectedPoint.variant] : null;
  const clock = index === 0 ? "Before the first report" : formatEastern(ordered[Math.min(index, ordered.length) - 1]?.first_seen);

  function togglePlay() {
    if (reduced) {
      setIndex(ordered.length);
      setPlaying(false);
      return;
    }
    if (index >= ordered.length) setIndex(0);
    setPlaying((current) => !current);
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(16rem,0.8fr)]">
      <div>
        <div className="relative aspect-[640/440] overflow-hidden rounded-[12px] border border-line bg-paper">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="h-full w-full"
            role="img"
            aria-label={`Mutation map. Each dot is a reported message. ${variantNames.length} wordings. ${visible.length} of ${ordered.length} reports are visible.`}
          >
            <rect x={PAD - 8} y={PAD - 8} width={VIEW_W - (PAD - 8) * 2} height={VIEW_H - (PAD - 8) * 2} fill="none" stroke="#E7E1D6" />
            {summaries.map((summary) => {
              const group = visible.filter((point) => point.variant === summary.index);
              if (group.length === 0) return null;
              const hull = convexHull(group);
              const middle = centroid(group);
              const center = project(middle.x, middle.y);
              const label = shortVariantName(summary.name);
              const color = variantColor(summary.index);
              const width = Math.min(180, label.length * 6.6 + 18);
              return (
                <g key={summary.index}>
                  {hull.length >= 3 ? (
                    <polygon
                      points={hull.map((point) => {
                        const spot = project(point.x, point.y);
                        return `${spot.sx},${spot.sy}`;
                      }).join(" ")}
                      fill={color}
                      fillOpacity={0.08}
                      stroke={color}
                      strokeWidth={1}
                    />
                  ) : null}
                  <rect
                    x={center.sx - width / 2}
                    y={center.sy - 22}
                    width={width}
                    height={20}
                    rx={10}
                    fill="#ffffff"
                    fillOpacity={0.92}
                  />
                  <text
                    x={center.sx}
                    y={center.sy - 8}
                    textAnchor="middle"
                    fill="#1C2230"
                    fontSize={12}
                    fontFamily="var(--font-fraunces), Georgia, serif"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
            {visible.map((point, pointIndex) => {
              const spot = project(point.x, point.y);
              const hot = pointIndex === hover || pointIndex === selected;
              const color = variantColor(point.variant);
              return (
                <circle
                  key={`${point.first_seen}-${point.x}-${point.y}`}
                  cx={spot.sx}
                  cy={spot.sy}
                  r={hot ? 5 : 3}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                  tabIndex={0}
                  role="button"
                  aria-label={`${variantNames[point.variant] ?? "Variant"}, ${formatEastern(point.first_seen)}, ZIP ${point.zip}. ${point.text_redacted}`}
                  onMouseEnter={() => setHover(pointIndex)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(pointIndex)}
                  onBlur={() => setHover((current) => (current === pointIndex ? null : current))}
                  onClick={() => setSelected(pointIndex)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelected(pointIndex);
                    }
                  }}
                />
              );
            })}
          </svg>
          {active ? (
            <div
              role="tooltip"
              className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-card bg-surface px-3 py-2 shadow-card sm:right-auto sm:max-w-xs"
            >
              <p className="text-sm font-medium text-ink">{variantNames[active.variant]}</p>
              <p className="text-sm text-ink">{active.text_redacted}</p>
              <p className="text-sm text-muted">
                {formatEastern(active.first_seen)} · ZIP {active.zip}
              </p>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={togglePlay} aria-pressed={playing}>
            {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            {playing ? "Pause" : "Play"}
          </Button>
          <label className="min-w-[12rem] flex-1 text-sm text-muted">
            <span className="sr-only">Scrub through report time</span>
            <input
              type="range"
              min={0}
              max={ordered.length}
              value={index}
              aria-valuemin={0}
              aria-valuemax={ordered.length}
              aria-valuenow={index}
              aria-valuetext={clock}
              onChange={(event) => setIndex(Number(event.target.value))}
              className="h-12 w-full accent-brand"
            />
          </label>
          <p className="min-w-[12rem] tabular-nums text-sm font-medium text-ink" aria-live="polite">
            {clock}
          </p>
        </div>
        {reduced ? (
          <p className="mt-2 text-sm text-muted">Motion is reduced, so every report is shown. Drag the slider to step through time.</p>
        ) : (
          <p className="mt-2 text-sm text-muted">Play watches the 72 hours in about 8 seconds. Dots arrive in the order they were reported.</p>
        )}
        <p className="mt-3 text-sm text-muted">
          Each dot is a reported message. Clusters are variants — the same scam reworded to slip past filters. Demo data: an illustrative layout, not yet computed from real text embeddings.
        </p>
      </div>

      <aside className="rounded-card border border-line bg-paper p-4" aria-live="polite">
        {selectedPoint && selectedSummary ? (
          <>
            <p className="text-sm font-medium text-muted">{variantLetter(selectedPoint.variant)} · {selectedSummary.name}</p>
            <h3 className="mt-1 font-display text-xl text-ink">This report</h3>
            <p className="mt-2 text-ink">{selectedPoint.text_redacted}</p>
            <p className="mt-2 text-sm text-muted">
              {formatEastern(selectedPoint.first_seen)} · ZIP {selectedPoint.zip}
            </p>
            <h3 className="mt-5 font-display text-lg text-ink">What changed from this wording’s first report</h3>
            {selectedPoint.text_redacted === selectedSummary.firstText ? (
              <p className="mt-2 text-ink">This is the first report of this wording.</p>
            ) : (
              <div className="mt-2 text-ink">
                <TextDiff from={selectedSummary.firstText} to={selectedPoint.text_redacted} />
              </div>
            )}
          </>
        ) : (
          <>
            <h3 className="font-display text-xl text-ink">Read a report</h3>
            <p className="mt-2 text-muted">Select a dot to see the redacted message and which words changed from that wording’s first report.</p>
          </>
        )}
      </aside>
    </div>
  );
}
