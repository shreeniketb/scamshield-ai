"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AudioLines, ArrowLeft, Download, MessageCircle, MessageSquare, Phone } from "lucide-react";
import { CampaignMiniMap } from "@/components/community/CampaignMiniMap";
import { MutationMap } from "@/components/community/MutationMap";
import { ProtectionOutcomeBar } from "@/components/community/ProtectionOutcomeBar";
import { ReportsAreaChart } from "@/components/community/ReportsAreaChart";
import { VariantCard } from "@/components/community/VariantCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoDataTag, isDemoCampaignId } from "@/components/ui/DemoDataTag";
import { Toast } from "@/components/ui/Toast";
import { campaignAreas, protectionSentence, protectionSplit, variantSummaries } from "@/lib/campaignView";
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

const channels: Record<string, { label: string; Icon: typeof Phone }> = {
  call: { label: "Call", Icon: Phone },
  voice: { label: "Voice clone", Icon: AudioLines },
  sms: { label: "Text", Icon: MessageSquare },
  whatsapp: { label: "WhatsApp", Icon: MessageCircle },
};

type CampaignDetailProps = {
  campaign: Campaign;
  points: MutationPoint[];
  network: WarningNetwork | null;
  zips: MapZip[];
};

export function CampaignDetail({ campaign, points, network, zips }: CampaignDetailProps) {
  const [toast, setToast] = useState<string | null>(null);
  const summaries = variantSummaries(points, campaign.variant_names);
  const original = summaries[0];
  const split = protectionSplit(campaign.id, network);
  const areas = campaignAreas(campaign.areas, zips, points);
  const areaNames = areas.map((zip) => zip.neighborhood).join(", ");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <>
      <section className="col-span-12">
        <Link href="/community" className="inline-flex min-h-12 items-center gap-2 text-sm text-brand">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Community Watch
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl text-ink sm:text-4xl">{campaign.name}</h1>
              {isDemoCampaignId(campaign.id) ? <DemoDataTag compact /> : null}
            </div>
            <p className="mt-2 text-muted">
              First seen {formatEastern(campaign.first_seen)}
              {" · "}
              <span className="tabular-nums">{points.length.toLocaleString("en-US")} reports</span>
              {" · "}
              <span className="tabular-nums">{campaign.reports_24h.toLocaleString("en-US")} in the last 24 hours</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone={tone[campaign.severity]}>{severityWord[campaign.severity]}</Badge>
              {campaign.channels.map((channel) => {
                const item = channels[channel] ?? { label: channel, Icon: MessageSquare };
                const Icon = item.Icon;
                return (
                  <span key={channel} className="inline-flex min-h-8 items-center gap-1.5 rounded-pill bg-surface px-3 text-sm text-ink">
                    <Icon aria-hidden="true" className="size-4" />
                    {item.label}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() =>
                setToast(`Your circle will see a warning about ${campaign.name}. No personal details are included.`)
              }
            >
              Warn my circle
            </Button>
            <Link
              href={`/community/campaign/${campaign.id}?briefing=1`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-pill bg-brand px-5 font-medium text-white hover:opacity-90"
            >
              <Download aria-hidden="true" className="size-4" />
              Download briefing
            </Link>
          </div>
        </div>
        <Card className="mt-4 border border-attention bg-attention-soft shadow-none">
          <p>
            <span className="font-medium">How to spot it. </span>
            {campaign.how_to_spot}
          </p>
        </Card>
      </section>

      <section className="col-span-12" aria-labelledby="reports-heading">
        <h2 id="reports-heading" className="mb-3 font-display text-2xl text-ink">
          Reports over time
        </h2>
        <Card>
          <ReportsAreaChart campaign={campaign} points={points} />
        </Card>
      </section>

      <section className="col-span-12" aria-labelledby="mutation-heading">
        <h2 id="mutation-heading" className="font-display text-2xl text-ink">
          The scam keeps changing its wording
        </h2>
        <p className="mb-3 mt-1 text-muted">Same ask, new sentences — so a filter that caught yesterday’s text misses today’s.</p>
        <Card>
          <MutationMap points={points} variantNames={campaign.variant_names} />
        </Card>
      </section>

      <section className="col-span-12" aria-labelledby="variants-heading">
        <h2 id="variants-heading" className="mb-3 font-display text-2xl text-ink">
          Variant cards
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {summaries.map((variant) => (
            <VariantCard
              key={variant.name}
              variant={variant}
              originalName={original?.name ?? "Variant A"}
              originalText={original?.firstText ?? ""}
            />
          ))}
        </div>
      </section>

      <section className="col-span-12 lg:col-span-7" aria-labelledby="spread-heading">
        <h2 id="spread-heading" className="mb-3 font-display text-2xl text-ink">
          {areaNames ? `Spreading through ${areaNames}` : "Where it’s spreading"}
        </h2>
        <Card>
          <CampaignMiniMap zips={areas} campaignName={campaign.name} />
        </Card>
      </section>

      <section className="col-span-12 lg:col-span-5" aria-labelledby="protection-heading">
        <h2 id="protection-heading" className="mb-3 font-display text-2xl text-ink">
          {protectionSentence(split)}
        </h2>
        <Card>
          <ProtectionOutcomeBar split={split} />
        </Card>
      </section>

      {toast ? (
        <div className="no-print fixed bottom-6 left-1/2 z-50 w-[min(32rem,calc(100%-2rem))] -translate-x-1/2">
          <Toast tone="safe" message={toast} onDismiss={() => setToast(null)} />
        </div>
      ) : null}
    </>
  );
}
