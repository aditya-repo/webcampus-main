"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ImagesLoadingContextValue = {
  forceLoading: (active: boolean) => void;
};

const ImagesLoadingContext = createContext<ImagesLoadingContextValue | null>(null);

/** Top progress bar while admin media uploads / saves are in flight. */
export function ImagesLoadingProvider({ children }: { children: ReactNode }) {
  const [forced, setForced] = useState(false);

  const forceLoading = useCallback((active: boolean) => {
    setForced(active);
  }, []);

  const value = useMemo(() => ({ forceLoading }), [forceLoading]);

  return (
    <ImagesLoadingContext.Provider value={value}>
      {forced ? <TopLoadingBar /> : null}
      {children}
    </ImagesLoadingContext.Provider>
  );
}

function TopLoadingBar() {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-1 overflow-hidden bg-slate-200/90"
      role="progressbar"
      aria-busy
      aria-valuetext="Uploading"
    >
      <div className="media-load-bar h-full w-1/3 rounded-full bg-sidebar" />
    </div>
  );
}

function useImagesLoadingContext() {
  return useContext(ImagesLoadingContext);
}

/** Show the upload bar while `active` is true (e.g. during upload + patch API calls). */
export function useForceImagesLoading(active: boolean) {
  const loading = useImagesLoadingContext();
  useEffect(() => {
    loading?.forceLoading(active);
    return () => loading?.forceLoading(false);
  }, [loading, active]);
}
