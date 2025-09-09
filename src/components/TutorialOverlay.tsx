
import clsx from "clsx";
import styles from "./TutorialOverlay.module.scss";

export function TutorialOverlay({ onDismiss }: { onDismiss: () => void }) {
    return (
        <>
            <div className={clsx(styles.tutorialOverlay)} onClick={onDismiss} />
        </>
    )
}