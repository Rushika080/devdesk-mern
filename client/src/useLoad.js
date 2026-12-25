import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from './api';

// Loads a URL and ignores responses that arrive after the request has changed
export function useLoad(url, params) {
  const [state, setState] = useState({ data: null, error: '' });
  const [version, setVersion] = useState(0);
  const key = JSON.stringify(params ?? {});
  useEffect(() => {
    let current = true;
    api.get(url, JSON.parse(key))
      .then((data) => current && setState({ data, error: '' }))
      .catch((err) => current && setState({ data: null, error: errorText(err) }));
    return () => { current = false; };
  }, [url, key, version]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
