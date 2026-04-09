// resources/js/hooks/useExternalScript.js
import { useEffect, useState } from 'react';

export default function useExternalScript({ src, attrs = {}, trigger }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!trigger || loaded) return;           // run once, only after trigger
    const s = document.createElement('script');
    s.src = src;
    Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
    s.async = true;
    document.body.appendChild(s);
    setLoaded(true);
    return () => {};                          // nothing to clean up
  }, [trigger, loaded, src, attrs]);

  return loaded;
}
