import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const maxOffset = 5000;

export function hasNextPage(offset: number, limit: number, total: number) {
  return offset + limit < total && offset + limit <= maxOffset;
}

export function useRecoverPage(
  offset: number,
  limit: number,
  total: number | undefined,
  isFetching: boolean,
) {
  const [, setParams] = useSearchParams();
  useEffect(() => {
    if (total === undefined || isFetching || offset === 0 || offset < total) return;
    const lastOffset = Math.max(0, Math.ceil(total / limit) - 1) * limit;
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.set('offset', String(lastOffset));
        return next;
      },
      { replace: true },
    );
  }, [offset, limit, total, isFetching, setParams]);
}

export function queryInteger(
  params: URLSearchParams,
  key: string,
  fallback: number,
  min: number,
  max: number,
) {
  const raw = params.get(key);
  const value = Number(raw);
  return raw !== null &&
    /^\d+$/.test(raw) &&
    Number.isSafeInteger(value) &&
    value >= min &&
    value <= max
    ? value
    : fallback;
}
export function pagination(params: URLSearchParams, defaultLimit = 25) {
  return {
    offset: queryInteger(params, 'offset', 0, 0, maxOffset),
    limit: queryInteger(params, 'limit', defaultLimit, 1, 200),
  };
}
export function pageRange(offset: number, count: number, total: number) {
  return count ? `${offset + 1}–${Math.min(offset + count, total)}` : '0';
}
