import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLabCluster } from '@/hooks/useLabCluster';
import type { LabClusterSummary } from '@/types/lab-cluster';

const liveSummary: LabClusterSummary = {
  timestamp: '2026-12-06T12:00:00.000Z',
  totalNodes: 3,
  onlineNodes: 2,
  offlineNodes: 1,
  totalGpus: 2,
  avgGpuUsagePercent: 45,
  avgCpuUsagePercent: 30,
  busyNodes: 1,
  idleNodes: 1,
  nodes: [
    {
      ip: '192.207.64.20',
      status: 'online',
      lastUpdated: '2026-12-06T12:00:00.000Z',
      cpu: { model: 'Intel i7', cores: 8, usagePercent: 5 },
      gpus: [
        {
          model: 'RTX 3060',
          usagePercent: 10,
          memoryUsedMb: 512,
          memoryTotalMb: 12288,
          temperatureC: 42,
        },
      ],
    },
    {
      ip: '192.207.64.10',
      status: 'online',
      lastUpdated: '2026-12-06T12:00:00.000Z',
      cpu: { model: 'AMD Ryzen 9', cores: 16, usagePercent: 55 },
      gpus: [
        {
          model: 'RTX 4090',
          usagePercent: 80,
          memoryUsedMb: 12000,
          memoryTotalMb: 24576,
          temperatureC: 71,
        },
      ],
    },
    {
      ip: '192.207.64.30',
      status: 'offline',
      lastUpdated: '2026-12-06T12:00:00.000Z',
    },
  ],
};

const remoteSummary: LabClusterSummary = {
  ...liveSummary,
  timestamp: '2026-12-06T11:00:00.000Z',
};

const snapshotSummary: LabClusterSummary = {
  ...liveSummary,
  timestamp: '2026-12-05T12:00:00.000Z',
  totalNodes: 1,
  onlineNodes: 1,
  offlineNodes: 0,
  busyNodes: 0,
  idleNodes: 1,
  nodes: [liveSummary.nodes[0]],
};

function jsonResponse(body: unknown, status = 200, contentType = 'application/json') {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': contentType },
  });
}

describe('useLabCluster', () => {
  beforeEach(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: false, writable: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('loads live API data first with initial loading state and clears stale/error flags', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(liveSummary));

    const { result } = renderHook(() => useLabCluster(0));

    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith('/api/lab-pc-status', expect.any(Object));
    expect(result.current.data?.timestamp).toBe(liveSummary.timestamp);
    expect(result.current.isStale).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('falls back to GitHub raw snapshot with isStale=false when local API fails', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Local API offline'))
      .mockResolvedValueOnce(jsonResponse(remoteSummary, 200, 'text/plain; charset=utf-8'));

    const { result } = renderHook(() => useLabCluster(0));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(fetchSpy).toHaveBeenNthCalledWith(1, '/api/lab-pc-status', expect.any(Object));
    expect(fetchSpy.mock.calls[1]?.[0]).toMatch(
      /^https:\/\/raw\.githubusercontent\.com\/baspisit\/myweb\/main\/public\/data\/lab-status\.json\?t=\d+$/,
    );
    expect(result.current.data?.timestamp).toBe(remoteSummary.timestamp);
    expect(result.current.isStale).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('falls back to /data/lab-status.json and marks data stale when live API and GitHub fail', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce(new Response('Not Found', { status: 404 }))
      .mockResolvedValueOnce(jsonResponse(snapshotSummary));

    const { result } = renderHook(() => useLabCluster(0));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(fetchSpy).toHaveBeenNthCalledWith(1, '/api/lab-pc-status', expect.any(Object));
    expect(fetchSpy.mock.calls[1]?.[0]).toMatch(
      /^https:\/\/raw\.githubusercontent\.com\/baspisit\/myweb\/main\/public\/data\/lab-status\.json\?t=\d+$/,
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(3, '/data/lab-status.json', expect.any(Object));
    expect(result.current.data?.timestamp).toBe(snapshotSummary.timestamp);
    expect(result.current.isStale).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('sets error state when live API, GitHub raw feed, and static snapshot all fail', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({ invalid: true }))
      .mockRejectedValueOnce(new Error('GitHub unreachable'))
      .mockResolvedValueOnce(new Response('Server Error', { status: 500 }));

    const { result } = renderHook(() => useLabCluster(0));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeTruthy();
    expect(result.current.isStale).toBe(false);
  });

  it('filters and sorts workstation nodes', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(jsonResponse(liveSummary));

    const { result } = renderHook(() => useLabCluster(0));
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Default IP ascending order
    expect(result.current.nodes.map((n) => n.ip)).toEqual([
      '192.207.64.10',
      '192.207.64.20',
      '192.207.64.30',
    ]);

    act(() => result.current.setFilter('busy'));
    expect(result.current.nodes.map((n) => n.ip)).toEqual(['192.207.64.10']);

    act(() => result.current.setFilter('offline'));
    expect(result.current.nodes.map((n) => n.ip)).toEqual(['192.207.64.30']);

    act(() => {
      result.current.setFilter('all');
      result.current.setSearch('4090');
    });
    expect(result.current.nodes.map((n) => n.ip)).toEqual(['192.207.64.10']);

    act(() => {
      result.current.setSearch('');
      result.current.setSort('temp-desc');
    });
    expect(result.current.nodes.map((n) => n.ip)).toEqual([
      '192.207.64.10',
      '192.207.64.20',
      '192.207.64.30',
    ]);
  });

  it('pauses interval polling while document is hidden and refreshes when visible', async () => {
    vi.useFakeTimers();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() => Promise.resolve(jsonResponse(liveSummary)));

    renderHook(() => useLabCluster(10));

    await act(async () => {
      await Promise.resolve();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Hide document and advance timer past polling interval
    Object.defineProperty(document, 'hidden', { configurable: true, value: true, writable: true });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await act(async () => {
      vi.advanceTimersByTime(30000);
      await Promise.resolve();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Become visible again -> triggers immediate refresh and resumes polling
    Object.defineProperty(document, 'hidden', { configurable: true, value: false, writable: true });
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
      await Promise.resolve();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
