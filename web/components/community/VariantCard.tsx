import { TextDiff } from "@/components/community/TextDiff";
import { Card } from "@/components/ui/Card";
import { variantColor, variantLetter, type VariantSummary } from "@/lib/campaignView";
import { formatEastern } from "@/lib/time";

type VariantCardProps = {
  variant: VariantSummary;
  originalName: string;
  originalText: string;
};

export function VariantCard({ variant, originalName, originalText }: VariantCardProps) {
  const letter = variantLetter(variant.index);
  const share = Math.round(variant.share * 100);
  const sameAsOriginal = variant.exampleText.trim() === originalText.trim();

  return (
    <Card>
      <div className="flex items-start gap-3">
        <span
          className="mt-1 inline-block size-3 shrink-0 rounded-full"
          style={{ backgroundColor: variantColor(variant.index) }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h3 className="font-display text-xl text-ink">{variant.name}</h3>
          <p className="mt-1 text-sm text-muted">
            First seen {variant.firstSeen ? formatEastern(variant.firstSeen) : "—"}
            {" · "}
            <span className="tabular-nums">{share}%</span> of reports
          </p>
        </div>
      </div>

      <div className="mt-4 text-ink">
        {variant.index === 0 || sameAsOriginal ? (
          <p>{variant.exampleText || variant.firstText}</p>
        ) : (
          <TextDiff from={originalText} to={variant.exampleText} />
        )}
      </div>
      <p className="mt-3 text-sm text-muted">
        {variant.index === 0
          ? `Variant ${letter} is the first wording. Later cards underline what changed.`
          : `Compared with ${originalName}. Underline is new. Strikethrough was in the first wording.`}
      </p>
    </Card>
  );
}
