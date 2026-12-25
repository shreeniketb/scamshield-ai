import { protectionSentence, protectionTotal, type ProtectionSplit } from "@/lib/campaignView";

type ProtectionOutcomeBarProps = {
  split: ProtectionSplit;
};

const segments = [
  { key: "warnedBefore" as const, label: "Warned before", className: "bg-safe" },
  { key: "warnedAfter" as const, label: "Warned after", className: "bg-chart-2" },
  { key: "outside" as const, label: "Not in network", className: "bg-muted" },
];

export function ProtectionOutcomeBar({ split }: ProtectionOutcomeBarProps) {
  const total = protectionTotal(split);
  const sentence = protectionSentence(split);

  if (total === 0) {
    return <p className="text-muted">{sentence}</p>;
  }

  return (
    <div>
      <div
        className="mt-4 flex h-4 overflow-hidden rounded-pill bg-line"
        role="img"
        aria-label={`${sentence}. Warned before ${split.warnedBefore}. Warned after ${split.warnedAfter}. Not in network ${split.outside}.`}
      >
        {segments.map((segment) => {
          const count = split[segment.key];
          if (count <= 0) return null;
          return (
            <div
              key={segment.key}
              className={segment.className}
              style={{ width: `${(count / total) * 100}%` }}
            />
          );
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {segments.map((segment) => (
          <li key={segment.key} className="inline-flex items-center gap-2">
            <span className={`inline-block size-3 rounded-full ${segment.className}`} aria-hidden="true" />
            <span>
              {segment.label}{" "}
              <span className="tabular-nums font-medium">{split[segment.key].toLocaleString("en-US")}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
