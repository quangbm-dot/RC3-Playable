export interface InteractiveOption {
  id: string;
  label: string;
}

export interface InteractiveNode {
  id: string;
  /** exchange_swap: a variant replaces the canon paragraphs; insert: a variant adds paragraphs. */
  type: "exchange_swap" | "insert";
  label: string;
  at_slug: string;
  to_slug?: string;
  /** exchange_swap: canon paragraphs from_para..to_para_end are replaced by the variant. */
  from_para?: number;
  to_para_end?: number;
  /** insert: the variant is added before paragraph `to_para`. */
  to_para?: number;
  prompt: string;
  /** The first option is always the canon (empty text). */
  options: InteractiveOption[];
  /** optionId -> variant text, paragraphs separated by a blank line. "" = canon. */
  texts: Record<string, string>;
}

export interface InteractiveChapter {
  slug: string;
  title: string;
  paras: string[];
}

export interface InteractiveStory {
  slug: string;
  chapters: InteractiveChapter[];
  nodes: InteractiveNode[];
}
