import { CampaignBriefing } from "@/components/community/CampaignBriefing";
import { CampaignDetail } from "@/components/community/CampaignDetail";
import { getCampaign, getCampaignPoints, getMap, getWarningNetwork } from "@/lib/api";

type CampaignPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ briefing?: string }>;
};

export default async function CampaignPage({ params, searchParams }: CampaignPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const [campaign, points, network, zips] = await Promise.all([
    getCampaign(id),
    getCampaignPoints(id),
    getWarningNetwork(id),
    getMap(),
  ]);

  if (!campaign) {
    return <p className="col-span-12">We could not find that campaign.</p>;
  }

  if (query.briefing === "1") {
    return <CampaignBriefing campaign={campaign} points={points} network={network} zips={zips} />;
  }

  return <CampaignDetail campaign={campaign} points={points} network={network} zips={zips} />;
}
