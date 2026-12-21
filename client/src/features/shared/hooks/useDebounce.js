import { useEffect, useState } from "react";

// returns the value only after it has stopped changing for `delay` milliseconds
export const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // typing again cancels the waiting timer
  }, [value, delay]);

  return debounced;
};