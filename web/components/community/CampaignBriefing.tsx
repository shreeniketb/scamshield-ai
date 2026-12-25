import Link from "next/link";
import { PrintButton } from "@/components/community/PrintButton";
import { ProtectionOutcomeBar } from "@/components/community/ProtectionOutcomeBar";
import { Badge } from "@/components/ui/Badge";
import { DemoDataTag, isDemoCampaignId } from "@/components/ui/DemoDataTag";
import {
  campaignAreas,
  protectionSentence,
  protectionSplit,
  shortVariantName,
  variantColor,
  variantLetter,
  variantSummaries,
} from "@/lib/campaignView";
import { formatEastern } from "@/lib/time";
import type { Campaign, CampaignSeverity, MapZip, MutationPoint, WarningNetwork } from "@/lib/types";

const tone: Record<CampaignSeverity, "critical" | "attention" | "info"> = {
  critical: "critical",
  warning: "attention",
  info: "info",
};

const severityWord: Record<CampaignSeverity, string> = {
  critical: "Critical",
  warning: "Warning",
  info: "Info",
};

type CampaignBriefingProps = {
  campaign: Campaign;
  points: MutationPoint[];
  network: WarningNetwork | null;
  zips: MapZip[];
};

export function CampaignBriefing({ campaign, points, network, zips }: CampaignBriefingProps) {
  const summaries = variantSummaries(points, campaign.variant_names);
  const split = protectionSplit(campaign.id, network);
  const areas = campaignAreas(campaign.areas, zips, points);

  return (
    <article className="col-span-12 mx-auto max-w-3xl bg-surface p-6 shadow-card print:shadow-none sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brand">ScamShield · Community Watch briefing</p>
          <h1 className="mt-1 font-display text-3xl text-ink">{campaign.name}</h1>
          <p className="mt-2 text-sm text-muted">
            First seen {formatEastern(campaign.first_seen)} ·{" "}
            <span className="tabular-nums">{points.length.toLocaleString("en-US")} reports</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isDemoCampaignId(campaign.id) ? <DemoDataTag compact /> : null}
          <Badge tone={tone[campaign.severity]}>{severityWord[campaign.severity]}</Badge>
          <PrintButton />
        </div>
      </div>

      <p className="mt-5 rounded-card bg-attention-soft px-4 py-3 text-ink">
        <span className="font-medium">How to spot it. </span>
        {campaign.how_to_spot}
      </p>

      <h2 className="mt-6 font-display text-xl text-ink">{protectionSentence(split)}</h2>
      <div className="mt-3">
        <ProtectionOutcomeBar split={split} />
      </div>

      <h2 className="mt-6 font-display text-xl text-ink">Wordings in circulation</h2>
      <ul className="mt-3 space-y-3">
        {summaries.map((variant) => (
          <li key={variant.name}>
            <p className="font-medium text-ink">
              <span
                className="mr-2 inline-block size-2.5 rounded-full"
                style={{ backgroundColor: variantColor(variant.index) }}
                aria-hidden="true"
              />
              {variantLetter(variant.index)} · {shortVariantName(variant.name)}
              <span className="ml-2 tabular-nums text-sm font-normal text-muted">
                {Math.round(variant.share * 100)}%
              </span>
            </p>
            <p className="mt-1 text-sm text-ink">{variant.exampleText}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 font-display text-xl text-ink">Where it’s spreading</h2>
      <ul className="mt-2 text-sm text-ink">
        {areas.map((zip) => (
          <li key={zip.zip}>
            {zip.neighborhood} · ZIP {zip.zip} ·{" "}
            <span className="tabular-nums">{zip.reports.toLocaleString("en-US")} reports</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm text-muted">
        Demo data. No names, phone numbers, or live links are included. Areas appear only after several reports.
      </p>
      <p className="no-print mt-4">
        <Link href={`/community/campaign/${campaign.id}`} className="inline-flex min-h-12 items-center text-brand">
          Back to the live campaign
        </Link>
      </p>
    </article>
  );
}
