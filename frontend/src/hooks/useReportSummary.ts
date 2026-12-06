import { useCallback, useEffect, useState } from 'react';
import { bookingsApi } from '../api/bookings.api';
import type { ReportSummary } from '../types';

export interface ReportSummaryState {
  /** Last loaded report; kept while the next period loads so the page does not flash. */
  readonly data: ReportSummary | null;
  readonly loading: boolean;
  readonly error: unknown;
  readonly reload: () => void;
}

interface Result {
  readonly key: string;
  readonly data: ReportSummary | null;
  readonly error: unknown;
}

/** Report for `year`, or for one month of it when `month` is set (1–12). */
export function useReportSummary(year: number, month: number | null): ReportSummaryState {
  const [attempt, setAttempt] = useState<number>(0);
  const [result, setResult] = useState<Result>({ key: '', data: null, error: null });
  const key = `${year}-${month ?? 'all'}-${attempt}`;

  useEffect(() => {
    let active = true;
    bookingsApi
      .reportSummary(year, month ?? undefined)
      .then((data) => {
        if (active) setResult({ key, data, error: null });
      })
      .catch((error: unknown) => {
        if (active) setResult((previous) => ({ key, data: previous.data, error }));
      });
    return () => {
      active = false;
    };
  }, [key, year, month]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return {
    data: result.data,
    loading: result.key !== key,
    error: result.key === key ? result.error : null,
    reload,
  };
}
