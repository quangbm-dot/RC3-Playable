import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./HotSearchView.module.scss";
import iconImg from "../assets/Icon/icon.png";
import { CONFIGS } from "../data/configs";
import { HOT_E_POOL, HOT_E_INITIAL_SLUG, type HotCover } from "../data/hotSearchData";
import { useClipboardTracker } from "./useClipboardTracker"; // <-- IMPORT HOOK MỚI

interface HotSearchViewProps {
  onCallToAction: () => void;
}

type CoverItem = HotCover;
const COVER_POOL: CoverItem[] = HOT_E_POOL;
const STACK_SIZE = 4;
const ROTATE_INTERVAL_MS = 2600;

// Các hàm helper giữ nguyên
function pickRandom(exclude: Set<string>): CoverItem {
  const available = COVER_POOL.filter((c) => !exclude.has(c.slug));
  const list = available.length > 0 ? available : COVER_POOL;
  return list[Math.floor(Math.random() * list.length)];
}

function buildInitialStack(): CoverItem[] {
  const stack: CoverItem[] = [];
  const used = new Set<string>();
  const initial = COVER_POOL.find((c) => c.slug === HOT_E_INITIAL_SLUG) ?? COVER_POOL[0];
  if (initial) {
    stack.push(initial);
    used.add(initial.slug);
  }
  while (stack.length < STACK_SIZE) {
    const c = pickRandom(used);
    used.add(c.slug);
    stack.push(c);
  }
  return stack;
}

let uidCounter = 0;
const nextUid = () => `e-card-${++uidCounter}`;

interface CardEntry {
  uid: string;
  cover: CoverItem;
}

export function HotSearchView({ onCallToAction }: HotSearchViewProps) {
  const initial = useMemo(
    () => buildInitialStack().map((c) => ({ uid: nextUid(), cover: c })),
    [],
  );
  const [cards, setCards] = useState<CardEntry[]>(initial);

  // 1. GỌI HOOK CLIIPBOARD
  const { 
    codeToCopyRef, 
    overrideActiveRef, 
    silentClipboardWrite, 
    fullClipboardWrite, 
    debug 
  } = useClipboardTracker(initial[0].cover.slug);

  useEffect(() => {
    const tick = () => {
      setCards((prev) => {
        const remainingSlugs = new Set(prev.slice(1).map((c) => c.cover.slug));
        const next = pickRandom(remainingSlugs);
        const newStack = [...prev.slice(1), { uid: nextUid(), cover: next }];
        const newFront = newStack[0];
        if (newFront && !overrideActiveRef.current) {
          codeToCopyRef.current = newFront.cover.slug;
          void silentClipboardWrite(newFront.cover.slug);
        }
        return newStack;
      });
    };
    const id = window.setInterval(tick, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [overrideActiveRef, codeToCopyRef, silentClipboardWrite]);

  const handleCallToActionClick = async () => {
    await fullClipboardWrite(codeToCopyRef.current);
    onCallToAction();
  };

  const front = cards[0];

  return (
    <div className={styles.container} onClick={handleCallToActionClick}>
      {/* ===== DEBUG TOOL UI ===== */}
      {CONFIGS.Dev.isShowDebugClipBoard && (
        <div className="fixed top-20 right-4 z-[100] bg-black/80 p-4 rounded-lg border border-yellow-500 shadow-xl w-72" onClick={(e) => e.stopPropagation()}>
          <p className="text-yellow-500 text-xs font-bold mb-3 uppercase flex justify-between items-center">
            <span>Tester Debug Tool</span>
          </p>
          <div className="space-y-4">
            <div>
              <label className="text-white text-[10px] block mb-1">Mã SẴN SÀNG COPY:</label>
              <div className="text-green-400 text-xs bg-gray-900 p-2 rounded truncate font-mono border border-gray-700">
                {debug.confirmedCode || codeToCopyRef.current || "--- Chờ rotate hoặc nhập ---"}
              </div>
            </div>
            <div>
              <label className="text-white text-[10px] block mb-1">Ghi đè mã test:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={debug.inputValue}
                  onChange={(e) => debug.setInputValue(e.target.value)}
                  placeholder="Nhập mã..."
                  className="w-full bg-gray-800 text-white text-xs p-2 rounded border border-gray-600 focus:border-yellow-500 outline-none"
                />
                <button onClick={debug.handleConfirmCode} className="bg-yellow-500 hover:bg-yellow-600 text-black text-[10px] font-bold px-3 rounded">
                  XÁC NHẬN
                </button>
              </div>
            </div>
            {debug.confirmedCode && (
              <button onClick={() => debug.handleClearCode(cards[0]?.cover.slug || "")} className="w-full bg-red-500/20 hover:bg-red-500/40 text-red-400 text-[10px] py-1 rounded border border-red-500/50">
                Hủy ghi đè (Reset)
              </button>
            )}
          </div>
        </div>
      )}

      <header className={styles.header}>
        <img src={iconImg} alt="App icon" className={styles.icon} />
        <h1 className={styles.title}>Hot Search</h1>
      </header>

      {/* CÁC PHẦN UI CÒN LẠI GIỮ NGUYÊN - CHỈ ĐỔI SỰ KIỆN THÀNH handleCallToActionClick */}
      <button
        type="button"
        className={styles.searchBar}
        onClick={(e) => { e.stopPropagation(); handleCallToActionClick(); }}
        aria-label="Open in app"
      >
        <span className={styles.searchIcon}>🔍</span>
        <div className={styles.searchTextWrap}>
          <AnimatePresence mode="wait">
            <motion.span
              key={`search-${front?.uid || "empty"}`}
              className={styles.searchText}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
            >
              {front?.cover.title || ""}
            </motion.span>
          </AnimatePresence>
        </div>
      </button>

      <div className={styles.stage}>
        <div className={styles.stack}>
          <AnimatePresence>
            {cards.map((card, idx) => {
              const scale = 1 - idx * 0.1;
              const yOffset = -idx * 24;
              const opacity = 1 - idx * 0.22;
              const z = STACK_SIZE - idx;
              return (
                <motion.div key={card.uid} className={styles.card} style={{ zIndex: z }} initial={{ opacity: 0, scale: scale - 0.05, y: yOffset - 40 }} animate={{ opacity, scale, y: yOffset }} exit={{ opacity: 0, scale: 1.05, y: 110, rotate: -6 }} transition={{ duration: 1.17, ease: [0.22, 1, 0.36, 1] }}>
                  <img src={card.cover.src} alt={card.cover.title} className={styles.cover} draggable={false} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      <div className={styles.subtitleWrap}>
        <AnimatePresence mode="wait">
          <motion.div key={front?.uid || "empty"} className={styles.subtitle} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.65 }}>
            {front?.cover.title || ""}
          </motion.div>
        </AnimatePresence>
      </div>

      <motion.button className={styles.cta} onClick={(e) => { e.stopPropagation(); handleCallToActionClick(); }} whileTap={{ scale: 0.96 }}>
        Read Now!
      </motion.button>

      <div className={styles.bottomSpacer} />
    </div>
  );
}