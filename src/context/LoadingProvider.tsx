import { PropsWithChildren, useEffect, useState } from "react";
import Loading from "../components/Loading";

export const LoadingProvider = ({ children }: PropsWithChildren) => {
  const [isLoading, setIsLoading] = useState(true);
  const [loading, setLoading] = useState(0);

  useEffect(() => {
    const startTime = performance.now();
    const duration = 1500;
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const percent = Math.min(100, Math.round((elapsed / duration) * 100));
      setLoading(percent);
      if (percent >= 100) {
        window.clearInterval(interval);
      }
    }, 30);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <>
      {isLoading && <Loading percent={loading} setIsLoading={setIsLoading} />}
      <main className="main-body">{children}</main>
    </>
  );
};
