import type { CSSProperties, ElementType } from "react";

type WordsProps = { text: string; as?: ElementType; className?: string };

/** Text whose words surface one by one as the parent's `--in` goes 0 → 1. */
export function Words({ text, as: Tag = "p", className = "" }: WordsProps) {
  const words = text.split(" ");
  return (
    <Tag className={`words ${className}`} style={{ "--n": words.length } as CSSProperties}>
      {words.map((word, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
