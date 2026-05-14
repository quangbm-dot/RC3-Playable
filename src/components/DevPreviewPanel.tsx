import type { DevStoryMeta } from "../data/devStories";

type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

interface DevPreviewPanelProps {
  total: number;
  index: number;
  type: PlayableType;
  meta?: DevStoryMeta;
  onPrev: () => void;
  onNext: () => void;
  onTypeChange: (t: PlayableType) => void;
}

const TYPES: PlayableType[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const TYPE_LABELS: Record<PlayableType, string> = {
  A: 'A · Dark',
  B: 'B · White',
  C: 'C · Magazine',
  D: 'D · Reader',
  E: 'E · Hot Search',
  F: 'F · Hot Home',
  G: 'G · Dark + Hint',
  H: 'H · White + Hint',
};

export function DevPreviewPanel({
  total,
  index,
  type,
  meta,
  onPrev,
  onNext,
  onTypeChange,
}: DevPreviewPanelProps) {
  return (
    <div className="fixed top-3 left-3 z-[200] bg-black/85 text-white rounded-xl shadow-2xl border border-yellow-400/40 p-3 min-w-[300px] max-w-[420px] text-xs font-mono">
      <div className="flex items-center justify-between mb-2">
        <span className="text-yellow-400 font-bold tracking-wider uppercase">Dev Preview</span>
        <span className="text-white/50">{index + 1} / {total}</span>
      </div>

      {meta && (
        <div className="mb-3 space-y-1">
          <div className="text-green-400 truncate" title={meta.rowName}>
            <span className="text-white/40">name:</span> {meta.rowName || '(unnamed)'}
          </div>
          <div className="flex gap-3 text-white/70">
            <span><span className="text-white/40">slug:</span> {meta.slug}</span>
            <span><span className="text-white/40">csv type:</span> {meta.type}</span>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 mb-3">
        <button
          onClick={onPrev}
          className="flex-1 bg-white/10 hover:bg-white/20 py-2 rounded border border-white/20 disabled:opacity-30"
          disabled={total === 0}
        >
          ← Prev
        </button>
        <button
          onClick={onNext}
          className="flex-1 bg-white/10 hover:bg-white/20 py-2 rounded border border-white/20 disabled:opacity-30"
          disabled={total === 0}
        >
          Next →
        </button>
      </div>

      <div className="text-white/40 mb-1">view:</div>
      <div className="grid grid-cols-4 gap-1">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => onTypeChange(t)}
            className={
              'py-1.5 px-1 rounded border text-[10px] tracking-wider uppercase truncate ' +
              (t === type
                ? 'bg-yellow-400 text-black border-yellow-400 font-bold'
                : 'bg-transparent border-white/20 hover:bg-white/10')
            }
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>
    </div>
  );
}
