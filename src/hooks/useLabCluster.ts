import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GpuInfo, LabClusterSummary, NodeStatus } from '@/types/lab-cluster';

export type FilterStatus = 'all' | 'idle' | 'busy' | 'offline';
export type SortField = 'ip' | 'cpu-desc' | 'gpu-desc' | 'temp-desc' | 'status';

const FETCH_TIMEOUT_MS = 8000;
const DEFAULT_REMOTE_LAB_STATUS_URL =
  'https://raw.githubusercontent.com/baspisit/myweb/main/public/data/lab-status.json';

function getRemoteLabStatusUrl(): string {
  const configured = import.meta.env.VITE_LAB_STATUS_URL?.trim();
  const base = configured || DEFAULT_REMOTE_LAB_STATUS_URL;
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}t=${Date.now()}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isGpuInfo(value: unknown): value is GpuInfo {
  if (!isRecord(value)) return false;
  return (
    typeof value.model === 'string' &&
    typeof value.usagePercent === 'number' &&
    typeof value.memoryUsedMb === 'number' &&
    typeof value.memoryTotalMb === 'number' &&
    typeof value.temperatureC === 'number'
  );
}

function isNodeStatus(value: unknown): value is NodeStatus {
  if (!isRecord(value)) return false;
  if (
    typeof value.ip !== 'string' ||
    (value.status !== 'online' && value.status !== 'offline') ||
    typeof value.lastUpdated !== 'string'
  ) {
    return false;
  }
  if (value.gpus !== undefined && (!Array.isArray(value.gpus) || !value.gpus.every(isGpuInfo))) {
    return false;
  }
  if (
    value.cpu !== undefined &&
    (!isRecord(value.cpu) ||
      typeof value.cpu.model !== 'string' ||
      typeof value.cpu.cores !== 'number' ||
      typeof value.cpu.usagePercent !== 'number')
  ) {
    return false;
  }
  if (
    value.ram !== undefined &&
    (!isRecord(value.ram) ||
      typeof value.ram.totalMb !== 'number' ||
      typeof value.ram.usedMb !== 'number' ||
      typeof value.ram.usagePercent !== 'number')
  ) {
    return false;
  }
  return true;
}

export function isLabClusterSummary(value: unknown): value is LabClusterSummary {
  if (!isRecord(value)) return false;
  return (
    typeof value.timestamp === 'string' &&
    typeof value.totalNodes === 'number' &&
    typeof value.onlineNodes === 'number' &&
    typeof value.offlineNodes === 'number' &&
    typeof value.totalGpus === 'number' &&
    typeof value.avgGpuUsagePercent === 'number' &&
    typeof value.avgCpuUsagePercent === 'number' &&
    typeof value.busyNodes === 'number' &&
    typeof value.idleNodes === 'number' &&
    Array.isArray(value.nodes) &&
    value.nodes.every(isNodeStatus)
  );
}

async function fetchSummaryWithTimeout(
  url: string,
  timeoutMs: number,
  parentSignal: AbortSignal,
  options: { requireJsonContentType?: boolean } = {},
): Promise<LabClusterSummary> {
  const { requireJsonContentType = true } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const handleParentAbort = () => controller.abort();

  if (parentSignal.aborted) {
    clearTimeout(timeoutId);
    throw new DOMException('Aborted', 'AbortError');
  }

  parentSignal.addEventListener('abort', handleParentAbort, { once: true });

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    const contentType = response.headers?.get?.('content-type') || '';
    if (contentType.includes('text/html')) {
      throw new Error(`Unexpected content-type: ${contentType}`);
    }
    if (requireJsonContentType && contentType && !contentType.includes('application/json')) {
      throw new Error(`Unexpected content-type: ${contentType}`);
    }
    const parsed: unknown = await response.json();
    if (!isLabClusterSummary(parsed)) {
      throw new Error('Invalid lab cluster payload');
    }
    return parsed;
  } finally {
    clearTimeout(timeoutId);
    parentSignal.removeEventListener('abort', handleParentAbort);
  }
}

export function useLabCluster(autoRefreshIntervalSec: number = 30) {
  const [data, setData] = useState<LabClusterSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [sort, setSort] = useState<SortField>('ip');

  const mountedRef = useRef(true);
  const activeControllerRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async (forceRefresh = false) => {
    if (!mountedRef.current) return;

    activeControllerRef.current?.abort();
    const controller = new AbortController();
    activeControllerRef.current = controller;

    if (forceRefresh) {
      setRefreshing(true);
    }

    try {
      // 1. Try live local API endpoint first
      try {
        const liveUrl = `/api/lab-pc-status${forceRefresh ? '?refresh=true' : ''}`;
        const liveSummary = await fetchSummaryWithTimeout(
          liveUrl,
          FETCH_TIMEOUT_MS,
          controller.signal,
        );
        if (!mountedRef.current || controller.signal.aborted) return;
        setData(liveSummary);
        setError(null);
        setIsStale(false);
        return;
      } catch {
        if (!mountedRef.current || controller.signal.aborted) return;
      }

      // 2. Try GitHub raw snapshot feed (hourly [skip ci] snapshot used on Netlify)
      try {
        const remoteSummary = await fetchSummaryWithTimeout(
          getRemoteLabStatusUrl(),
          FETCH_TIMEOUT_MS,
          controller.signal,
          { requireJsonContentType: false },
        );
        if (!mountedRef.current || controller.signal.aborted) return;
        setData(remoteSummary);
        setError(null);
        setIsStale(false);
        return;
      } catch {
        if (!mountedRef.current || controller.signal.aborted) return;
      }

      // 3. Fall back to bundled static snapshot
      try {
        const snapshotSummary = await fetchSummaryWithTimeout(
          '/data/lab-status.json',
          FETCH_TIMEOUT_MS,
          controller.signal,
        );
        if (!mountedRef.current || controller.signal.aborted) return;
        setData(snapshotSummary);
        setError(null);
        setIsStale(true);
        return;
      } catch {
        if (!mountedRef.current || controller.signal.aborted) return;
      }

      // 4. All live, remote, and static sources failed
      setError('Unable to load workstation status from live API, remote feed, or local snapshot.');
    } finally {
      if (mountedRef.current && !controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void fetchData(false);
    return () => {
      mountedRef.current = false;
      activeControllerRef.current?.abort();
    };
  }, [fetchData]);

  // Auto-refresh interval with Page Visibility pause/resume
  useEffect(() => {
    if (!autoRefreshIntervalSec || autoRefreshIntervalSec <= 0) return;

    let intervalId: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (intervalId !== null || document.hidden) return;
      intervalId = setInterval(() => {
        if (!document.hidden) {
          void fetchData(false);
        }
      }, autoRefreshIntervalSec * 1000);
    };

    const stopPolling = () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        void fetchData(false);
        startPolling();
      }
    };

    startPolling();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoRefreshIntervalSec, fetchData]);

  const filteredNodes = useMemo(() => {
    const nodes = data?.nodes || [];
    const normalizedSearch = search.trim().toLowerCase();

    return nodes.filter((node: NodeStatus) => {
      if (normalizedSearch) {
        const ipMatch = node.ip.toLowerCase().includes(normalizedSearch);
        const cpuMatch = node.cpu?.model.toLowerCase().includes(normalizedSearch) || false;
        const gpuMatch =
          node.gpus?.some((g) => g.model.toLowerCase().includes(normalizedSearch)) || false;
        if (!ipMatch && !cpuMatch && !gpuMatch) return false;
      }

      if (filter === 'all') return true;
      if (filter === 'offline') return node.status === 'offline';
      if (node.status === 'offline') return false;

      const maxGpu = Math.max(0, ...(node.gpus?.map((g) => g.usagePercent) || [0]));
      const cpuUsage = node.cpu?.usagePercent || 0;
      const isBusy = maxGpu >= 20 || cpuUsage >= 20;

      if (filter === 'busy') return isBusy;
      if (filter === 'idle') return !isBusy;

      return true;
    });
  }, [data, search, filter]);

  const sortedNodes = useMemo(() => {
    return [...filteredNodes].sort((a, b) => {
      if (sort === 'ip') {
        const numA = parseInt(a.ip.split('.').pop() || '0', 10);
        const numB = parseInt(b.ip.split('.').pop() || '0', 10);
        return numA - numB;
      }
      if (sort === 'status') {
        if (a.status !== b.status) return a.status === 'online' ? -1 : 1;
        const numA = parseInt(a.ip.split('.').pop() || '0', 10);
        const numB = parseInt(b.ip.split('.').pop() || '0', 10);
        return numA - numB;
      }
      if (sort === 'cpu-desc') {
        const cpuA = a.cpu?.usagePercent ?? -1;
        const cpuB = b.cpu?.usagePercent ?? -1;
        return cpuB - cpuA;
      }
      if (sort === 'gpu-desc') {
        const gpuA = Math.max(-1, ...(a.gpus?.map((g) => g.usagePercent) || [-1]));
        const gpuB = Math.max(-1, ...(b.gpus?.map((g) => g.usagePercent) || [-1]));
        return gpuB - gpuA;
      }
      if (sort === 'temp-desc') {
        const tempA = Math.max(-1, ...(a.gpus?.map((g) => g.temperatureC) || [-1]));
        const tempB = Math.max(-1, ...(b.gpus?.map((g) => g.temperatureC) || [-1]));
        return tempB - tempA;
      }
      return 0;
    });
  }, [filteredNodes, sort]);

  const refresh = useCallback(() => {
    void fetchData(true);
  }, [fetchData]);

  return {
    data,
    nodes: sortedNodes,
    totalRawCount: data?.nodes.length || 0,
    loading,
    refreshing,
    error,
    isStale,
    refresh,
    search,
    setSearch,
    filter,
    setFilter,
    sort,
    setSort,
  };
}
