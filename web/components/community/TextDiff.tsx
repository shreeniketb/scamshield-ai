import { wordDiff } from "@/lib/textDiff";

type TextDiffProps = {
  from: string;
  to: string;
};

export function TextDiff({ from, to }: TextDiffProps) {
  if (from.trim() === to.trim()) {
    return <p>{to}</p>;
  }

  const parts = wordDiff(from, to);

  return (
    <p>
      {parts.map((part, index) => {
        const spacer = index === parts.length - 1 ? "" : " ";
        if (part.kind === "added") {
          return (
            <span key={`${part.kind}-${index}`} className="underline decoration-attention decoration-2 text-attention">
              {part.word}
              {spacer}
            </span>
          );
        }
        if (part.kind === "removed") {
          return (
            <span key={`${part.kind}-${index}`} className="text-muted line-through">
              {part.word}
              {spacer}
            </span>
          );
        }
        return (
          <span key={`${part.kind}-${index}`}>
            {part.word}
            {spacer}
          </span>
        );
      })}
    </p>
  );
}
