import { Skeleton } from "@/components/ui/Skeleton";

export default function CampaignLoading() {
  return (
    <div className="col-span-12 space-y-4" aria-busy="true" aria-label="Loading campaign">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
