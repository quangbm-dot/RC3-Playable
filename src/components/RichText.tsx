import { Fragment, type CSSProperties } from "react";

const BOLD_COLOR = "#EF4444";

type Node =
  | { kind: "text"; value: string }
  | { kind: "color"; value: string }
  | { kind: "italic"; value: string };

function parseInline(text: string): Node[] {
  const nodes: Node[] = [];
  const re = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push({ kind: "text", value: text.slice(last, m.index) });
    if (m[1] !== undefined) nodes.push({ kind: "color", value: m[1] });
    else if (m[2] !== undefined) nodes.push({ kind: "italic", value: m[2] });
    last = re.lastIndex;
  }
  if (last < text.length) nodes.push({ kind: "text", value: text.slice(last) });
  return nodes;
}

interface RichTextProps {
  text: string;
  color?: string;
}

export function RichText({ text, color = BOLD_COLOR }: RichTextProps) {
  const nodes = parseInline(text);
  const colorStyle: CSSProperties = { color };
  return (
    <>
      {nodes.map((n, i) => {
        if (n.kind === "color") return <span key={i} style={colorStyle}>{n.value}</span>;
        if (n.kind === "italic") return <em key={i}>{n.value}</em>;
        return <Fragment key={i}>{n.value}</Fragment>;
      })}
    </>
  );
}
