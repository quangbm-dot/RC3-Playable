import { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

interface ContextType {
  webResponsiveStyle: string;
  // getMetadata: () => Promise<any>;
  // getTags: () => Promise<any>;
  // getChapter: (slug: string, order: number) => Promise<string>;
}

const defaultValue: ContextType = {
  webResponsiveStyle: "",
  // getMetadata: async () => null,
  // getTags: async () => null,
  // getChapter: async () => "",
};

const context = createContext<ContextType>(defaultValue);

interface ProviderProps {
  children: ReactNode;
}

const Provider: React.FC<ProviderProps> = ({ children }) => {
  const [webResponsiveStyle, setWebResponsiveStyle] = useState(
    defaultValue.webResponsiveStyle
  );
  // const baseUrl = import.meta.env.DEV
  //   ? "/api"
  //   : "https://v4--redchaptersdb.netlify.app";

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

  // Fetch API functions
  // const getMetadata = async () => {
  //   const res = await fetch(`${baseUrl}/metadata.json`);
  //   if (!res.ok) throw new Error("Failed to fetch metadata");
  //   return await res.json();
  // };

  // const getTags = async () => {
  //   const res = await fetch(`${baseUrl}/tags.json`);
  //   if (!res.ok) throw new Error("Failed to fetch tags");
  //   return await res.json();
  // };

  // const getChapter = async (slug: string, order: number) => {
  //   const res = await fetch(`${baseUrl}/novel/${slug}/${order}.txt`);
  //   if (!res.ok) throw new Error("Failed to fetch chapter");
  //   return await res.text();
  // };

  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const value = {
    webResponsiveStyle,
    // getMetadata,
    // getTags,
    // getChapter,
  };

  return <context.Provider value={value}>{children}</context.Provider>;
};

export { Provider, context };
