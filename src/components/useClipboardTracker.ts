import { useRef, useState, useCallback } from "react";

export function useClipboardTracker(initialCode: string = "") {
  const codeToCopyRef = useRef<string>(initialCode);
  const overrideActiveRef = useRef<boolean>(false);

  // States cho Debug Tool
  const [inputValue, setInputValue] = useState("");
  const [confirmedCode, setConfirmedCode] = useState("");

  const silentClipboardWrite = useCallback(async (text: string) => {
    if (!text) return;
    if (typeof document !== "undefined" && !document.hasFocus()) return;
    if (!navigator.clipboard || !window.isSecureContext) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Bỏ qua lỗi vì đây là copy ngầm
    }
  }, []);

  const fullClipboardWrite = useCallback(async (text: string) => {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "absolute";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      textArea.remove();
    } catch (err) {
      console.warn("Clipboard copy skipped:", err);
    }
  }, []);

  const handleConfirmCode = () => {
    if (inputValue.trim() !== "") {
      codeToCopyRef.current = inputValue;
      setConfirmedCode(inputValue);
      overrideActiveRef.current = true;
    }
  };

  const handleClearCode = (resetValue: string) => {
    setInputValue("");
    setConfirmedCode("");
    overrideActiveRef.current = false;
    codeToCopyRef.current = resetValue;
  };

  return {
    codeToCopyRef,
    overrideActiveRef,
    silentClipboardWrite,
    fullClipboardWrite,
    debug: {
      inputValue,
      setInputValue,
      confirmedCode,
      handleConfirmCode,
      handleClearCode,
    },
  };
}