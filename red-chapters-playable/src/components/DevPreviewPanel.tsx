import { useRef, useState } from "react";
import type { DevStoryMeta } from "../data/devStories";

type PlayableType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K' | 'L' | 'M' | 'N' | 'O';

interface DevPreviewPanelProps {
  total: number;
  index: number;
  type: PlayableType;
  meta?: DevStoryMeta;
  onPrev: () => void;
  onNext: () => void;
  onTypeChange: (t: PlayableType) => void;
}

const TYPES: PlayableType[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O'];
const TYPE_LABELS: Record<PlayableType, string> = {
  A: 'A · Dark',
  B: 'B · White',
  C: 'C · Magazine',
  D: 'D · Reader',
  E: 'E · Hot Search',
  F: 'F · Hot Home',
  G: 'G · Dark + Hint',
  H: 'H · White + Hint',
  I: 'I · Whisper',
  K: 'K · Search Card',
  L: 'L · Header Banner',
  M: 'M · Brand Head',
  N: 'N · App Bar',
  O: 'O · Blur Head',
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
  const [pos, setPos] = useState({ x: 12, y: 12 });
  const [collapsed, setCollapsed] = useState(false);
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragRef.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const x = Math.max(0, Math.min(window.innerWidth - 60, e.clientX - dragRef.current.dx));
    const y = Math.max(0, Math.min(window.innerHeight - 30, e.clientY - dragRef.current.dy));
    setPos({ x, y });
  };
  const handlePointerUp = (e: React.PointerEvent) => {
    dragRef.current = null;
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* noop */ }
  };

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      className={
        "fixed z-[200] bg-black/85 text-white rounded-xl shadow-2xl border border-yellow-400/40 text-xs font-mono " +
        (collapsed ? "p-1.5" : "p-3 min-w-[300px] max-w-[420px]")
      }
    >
      {/* Drag handle / header */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={
          "flex items-center justify-between cursor-move select-none touch-none " +
          (collapsed ? "" : "mb-2")
        }
      >
        <span className="text-yellow-400 font-bold tracking-wider uppercase flex items-center gap-1.5">
          <span className="text-white/40">⠿</span>
          {collapsed ? `Dev · ${type}` : "Dev Preview"}
        </span>
        <div className="flex items-center gap-2 pl-2">
          {!collapsed && <span className="text-white/50">{index + 1} / {total}</span>}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="w-5 h-5 flex items-center justify-center rounded bg-white/10 hover:bg-white/20 border border-white/20 text-white/80 leading-none"
            title={collapsed ? "Expand" : "Minimize"}
          >
            {collapsed ? "▢" : "–"}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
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
        </>
      )}
    </div>
  );
}
