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
    // Bỏ async
    const handleUserInteraction = useCallback(() => {
        const textToCopy = codeToCopyRef.current;
        if (textToCopy) {
            // Chạy đồng bộ
            const success = copyToClipboardPlayable(textToCopy);
            if (success) {
                setConfirmedCode(textToCopy);
                console.log("[Auto Copy] Chạm nội dung thành công:", textToCopy);
            }
        }
    }, []); // Loại bỏ dependency không cần thiết


    const copyToClipboardPlayable = (text: string): boolean => {
        if (!text) return false;

        try {
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-999999px";
            textArea.style.top = "-999999px";
            textArea.setAttribute("readonly", "");

            document.body.appendChild(textArea);

            textArea.focus();
            textArea.select();

            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);

            if (successful) {
                return true;
            }
        } catch (err) {
            console.warn("execCommand failed:", err);
        }


        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).catch(err => console.warn("Clipboard API failed", err));
            return true;
        }

        return false;
    };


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