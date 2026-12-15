import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient.js';

/**
 * Calls `onChange` whenever any of the given tables changes.
 * Calls are debounced so a burst of changes triggers one refetch.
 */
export function useRealtimeRefetch(tables, onChange) {
  const handler = useRef(onChange);
  handler.current = onChange;

  useEffect(() => {
    let timer;
    const fire = () => {
      clearTimeout(timer);
      timer = setTimeout(() => handler.current(), 150);
    };

    const channel = supabase.channel(`live-${tables.join('-')}-${Math.random().toString(36).slice(2)}`);
    tables.forEach((table) =>
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, fire)
    );
    channel.subscribe();

    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tables.join(',')]);
}
