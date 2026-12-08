import type { InteractiveChapter, InteractiveNode } from "./interactiveTypes";

export type BodyItem =
  | { kind: "para"; key: string; text: string }
  | { kind: "card"; key: string; node: InteractiveNode }
  | { kind: "variant"; key: string; node: InteractiveNode; optionId: string; paras: string[] };

/**
 * Lays a chapter out as a flat list of items: story paragraphs, choice cards and the
 * reader's variant text. Mirrors the interactive probe:
 *  - the card sits right before the paragraph(s) it can change;
 *  - `insert`: the picked variant is added before `to_para`, canon adds nothing;
 *  - `exchange_swap`: the picked variant replaces canon paragraphs from_para..to_para_end;
 *  - nothing picked yet (or canon picked) shows the unchanged canon story.
 * Nothing is hidden or blurred; the main plot is never altered.
 */
export function buildChapterItems(
  chapter: InteractiveChapter,
  nodes: InteractiveNode[],
  picked: Record<string, string>
): BodyItem[] {
  const items: BodyItem[] = [];
  const { paras, slug } = chapter;
  const mine = nodes.filter((n) => n.at_slug === slug);

  let i = 0;
  while (i < paras.length) {
    const here = mine.find((n) => (n.type === "insert" ? n.to_para === i : n.from_para === i));

    if (here) {
      items.push({ kind: "card", key: `card-${here.id}`, node: here });
      const optionId = picked[here.id];
      const text = optionId ? here.texts[optionId] || "" : "";
      const variantParas = text ? text.split("\n\n").map((p) => p.trim()).filter(Boolean) : [];

      if (here.type === "insert") {
        if (variantParas.length) {
          items.push({ kind: "variant", key: `var-${here.id}-${optionId}`, node: here, optionId, paras: variantParas });
        }
        // fall through: the canon paragraph at `i` still follows
      } else {
        const end = here.to_para_end ?? i;
        if (variantParas.length) {
          items.push({ kind: "variant", key: `var-${here.id}-${optionId}`, node: here, optionId, paras: variantParas });
        } else {
          for (let k = i; k <= end; k++) items.push({ kind: "para", key: `p-${slug}-${k}`, text: paras[k] });
        }
        i = end + 1;
        continue;
      }
    }

    items.push({ kind: "para", key: `p-${slug}-${i}`, text: paras[i] });
    i++;
  }
  return items;
}
