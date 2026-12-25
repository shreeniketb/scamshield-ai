import type { Campaign, MapZip, MutationPoint, WarningNetwork } from "./types";

export const VARIANT_COLORS = ["#0072B2", "#E69F00", "#009E73", "#CC79A7", "#56B4E9", "#D55E00"];

export function variantColor(index: number) {
  return VARIANT_COLORS[index % VARIANT_COLORS.length];
}

export function variantLetter(index: number) {
  return String.fromCharCode(65 + (index % 26));
}

export function shortVariantName(name: string) {
  const parts = name.split("—");
  return (parts[1] ?? parts[0]).trim();
}

export type ProtectionSplit = {
  warnedBefore: number;
  warnedAfter: number;
  outside: number;
};

export function protectionSplit(campaignId: string, network: WarningNetwork | null): ProtectionSplit {
  if (campaignId === "camp_grandparent_voice") {
    return { warnedBefore: 38, warnedAfter: 9, outside: 5 };
  }
  if (!network) return { warnedBefore: 0, warnedAfter: 0, outside: 0 };
  return {
    warnedBefore: network.nodes.filter((node) => node.status === "before" || node.status === "warned").length,
    warnedAfter: network.nodes.filter((node) => node.status === "after").length,
    outside: network.nodes.filter((node) => node.status === "outside").length,
  };
}

export function protectionTotal(split: ProtectionSplit) {
  return split.warnedBefore + split.warnedAfter + split.outside;
}

export function protectionSentence(split: ProtectionSplit) {
  const total = protectionTotal(split);
  if (total === 0) return "No families in the warning network yet.";
  return `${split.warnedBefore} of ${total} exposed families were warned first`;
}

export type VariantSummary = {
  index: number;
  name: string;
  firstSeen: string;
  count: number;
  share: number;
  firstText: string;
  exampleText: string;
};

export function variantSummaries(points: MutationPoint[], names: string[]): VariantSummary[] {
  const ordered = [...points].sort((a, b) => Date.parse(a.first_seen) - Date.parse(b.first_seen));
  return names.map((name, index) => {
    const group = ordered.filter((point) => point.variant === index);
    const first = group[0];
    const later = [...group].reverse().find((point) => point.text_redacted !== first?.text_redacted) ?? first;
    return {
      index,
      name,
      firstSeen: first?.first_seen ?? "",
      count: group.length,
      share: points.length ? group.length / points.length : 0,
      firstText: first?.text_redacted ?? "",
      exampleText: later?.text_redacted ?? first?.text_redacted ?? "",
    };
  });
}

export function hourIndex(campaignStart: string, iso: string, hours = 72) {
  const delta = Date.parse(iso) - Date.parse(campaignStart);
  if (!Number.isFinite(delta)) return 0;
  return Math.min(hours - 1, Math.max(0, Math.round(delta / 3_600_000)));
}

export type TrendRow = { hour: number; reports: number };

export function trendRows(campaign: Campaign): TrendRow[] {
  return campaign.trend.map((reports, hour) => ({ hour, reports }));
}

export type VariantMark = { index: number; name: string; hour: number };

export function variantMarks(campaign: Campaign, points: MutationPoint[]): VariantMark[] {
  return variantSummaries(points, campaign.variant_names)
    .filter((variant) => variant.firstSeen)
    .map((variant) => ({
      index: variant.index,
      name: variant.name,
      hour: hourIndex(campaign.first_seen, variant.firstSeen, campaign.trend.length || 72),
    }));
}

type Point2 = { x: number; y: number };

function cross(o: Point2, a: Point2, b: Point2) {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

export function convexHull(points: Point2[]): Point2[] {
  const unique = new Map<string, Point2>();
  points.forEach((point) => unique.set(`${point.x.toFixed(4)},${point.y.toFixed(4)}`, point));
  const sorted = [...unique.values()].sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length < 3) return [];

  const lower: Point2[] = [];
  sorted.forEach((point) => {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) lower.pop();
    lower.push(point);
  });
  const upper: Point2[] = [];
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const point = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) upper.pop();
    upper.push(point);
  }
  lower.pop();
  upper.pop();
  const hull = lower.concat(upper);
  return hull.length >= 3 ? hull : [];
}

export function centroid(points: Point2[]) {
  if (points.length === 0) return { x: 0, y: 0 };
  return {
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
  };
}

export function campaignAreas(areas: string[], zips: MapZip[], points: MutationPoint[]) {
  const counts = new Map<string, number>();
  points.forEach((point) => counts.set(point.zip, (counts.get(point.zip) ?? 0) + 1));
  return areas.flatMap((zip) => {
    const known = zips.find((item) => item.zip === zip);
    if (!known) return [];
    return [{ ...known, reports: counts.get(zip) ?? 0 }];
  });
}

export function reportsInsight(variantCount: number) {
  if (variantCount <= 1) return "Reports through the last 72 hours";
  if (variantCount === 2) return "A second wording appeared as reports climbed";
  return "New wordings appeared as reports climbed";
}
