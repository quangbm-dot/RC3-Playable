import { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

interface ContextType {
  webResponsiveStyle: string;
}

const defaultValue: ContextType = {
  webResponsiveStyle: "",
};

const context = createContext<ContextType>(defaultValue);

interface ProviderProps {
  children: ReactNode;
}

const Provider: React.FC<ProviderProps> = ({ children }) => {
  const [webResponsiveStyle, setWebResponsiveStyle] = useState(defaultValue.webResponsiveStyle);

  const handleResize = () => {
    const width = window.innerWidth;
    if (width <= 576) {
      setWebResponsiveStyle("is-phone");
    } else if (width >= 740 && width <= 1113) {
      setWebResponsiveStyle("is-tablet");
    } else {
      setWebResponsiveStyle("is-pc");
    }
  };

  // Khởi tạo responsive style và lắng nghe resize
  useEffect(() => {
    handleResize(); // Gọi lần đầu tiên
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const value = { webResponsiveStyle };

  return <context.Provider value={value}>{children}</context.Provider>;
};

export { Provider, context };
