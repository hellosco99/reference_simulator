'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Report } from '@/types/report';
import { fetchReport } from '../api';

type ReportState =
  | { status: 'loading' }
  | { status: 'ready'; data: Report }
  | { status: 'generating' }
  | { status: 'not_found' }
  | { status: 'error'; message: string };

const POLL_INTERVAL = 10000;

export function useReport(reportToken: string) {
  const [state, setState] = useState<ReportState>({ status: 'loading' });
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchReport(reportToken);
      if ('status' in data && data.status === 'generating') {
        setState({ status: 'generating' });
        return false; // not done, keep polling
      }
      setState({ status: 'ready', data: data as Report });
      return true; // done
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('NOT_FOUND') || message.includes('404')) {
        setState({ status: 'not_found' });
      } else {
        setState({ status: 'error', message: '리포트를 불러올 수 없습니��' });
      }
      return true; // stop polling on error
    }
  }, [reportToken]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const done = await load();
      if (cancelled) return;
      if (!done) {
        pollRef.current = setInterval(async () => {
          const finished = await load();
          if (finished && pollRef.current) {
            clearInterval(pollRef.current);
          }
        }, POLL_INTERVAL);
      }
    }

    init();

    return () => {
      cancelled = true;
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [load]);

  return { state, refetch: load };
}
