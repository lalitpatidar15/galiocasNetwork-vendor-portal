import { useCallback, useEffect, useState } from "react";

export const useInitialPrefetch = () => {
  /* ======================================== STATES */
  const [isLoading, setIsLoading] = useState(true);

  /* ======================================== FUNCTIONS */
  const prefetch = useCallback(async () => {
    try {
      setIsLoading(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* ======================================== RETURNS */
  useEffect(() => {
    prefetch();
  }, [prefetch]);
  return { isLoading };
};
