import { useRef, useState, useCallback } from "react";

export function useClipboardTracker(initialCode: string = "") {
    const codeToCopyRef = useRef<string>(initialCode);
    const overrideActiveRef = useRef<boolean>(false);

    const [inputValue, setInputValue] = useState("");
    const [confirmedCode, setConfirmedCode] = useState("");

    const silentClipboardWrite = useCallback(async (text: string) => {
        if (!text) return;
        if (typeof document !== "undefined" && !document.hasFocus()) return;
        if (!navigator.clipboard || !window.isSecureContext) return;
        try {
            await navigator.clipboard.writeText(text);
        } catch { }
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

    // THÊM HÀM NÀY: Xử lý khi user chạm vào nội dung (Copy chủ động)
    const handleUserInteraction = useCallback(async () => {
        const textToCopy = codeToCopyRef.current;
        if (textToCopy) {
            await fullClipboardWrite(textToCopy);
            setConfirmedCode(textToCopy); // Cập nhật lên UI Debug
            console.log("[Auto Copy] Chạm nội dung thành công:", textToCopy);
        }
    }, [fullClipboardWrite]);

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
        handleUserInteraction, // <-- TRẢ VỀ HÀM NÀY
        debug: {
            inputValue,
            setInputValue,
            confirmedCode,
            handleConfirmCode,
            handleClearCode,
        },
    };
}