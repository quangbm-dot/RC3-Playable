import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { Provider } from "./provider/Provider.tsx";
import { DarkModeProvider } from "./provider/DarkModeProvider.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider>
      <DarkModeProvider>
        <App />
      </DarkModeProvider>
    </Provider>
  </StrictMode>
);

// Mintegral / Mindwork (PlayTurbo review) keep showing "Loading" until the playable reports it is ready.
// The host injects window.gameReady; on every other network it does not exist and this does nothing.
const notifyReady = () => {
  try {
    const w = window as unknown as { gameReady?: () => void };
    if (typeof w.gameReady === "function") w.gameReady();
  } catch {
    /* ignore */
  }
};
if (document.readyState === "complete") requestAnimationFrame(notifyReady);
else window.addEventListener("load", () => requestAnimationFrame(notifyReady), { once: true });
