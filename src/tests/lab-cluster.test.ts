import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { execFileMock, readFileSyncMock } = vi.hoisted(() => ({
  execFileMock: vi.fn(),
  readFileSyncMock: vi.fn(),
}));

vi.mock('node:child_process', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:child_process')>();
  return {
    ...actual,
    default: {
      ...actual,
      execFile: execFileMock,
    },
    execFile: execFileMock,
  };
});

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return {
    ...actual,
    default: {
      ...actual,
      readFileSync: readFileSyncMock,
    },
    readFileSync: readFileSyncMock,
  };
});

import { fetchAllNodes, fetchNodeStatus, loadLabConfig } from '../../scripts/lab-monitor';

describe('Lab Cluster Monitor', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.LAB_SSH_USER;
    delete process.env.LAB_NODES;
    readFileSyncMock.mockImplementation(() => {
      throw new Error('ENOENT');
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('loads configuration from environment variables without reading local password files', () => {
    process.env.LAB_SSH_USER = 'labuser';
    process.env.LAB_NODES = '10.0.0.1, 10.0.0.2, 10.0.0.1';

    const config = loadLabConfig();
    expect(config.username).toBe('labuser');
    expect(config.ips).toEqual(['10.0.0.1', '10.0.0.2']);
    expect('password' in config).toBe(false);
  });

  it('falls back to default node list when env vars and mouse4 are absent', () => {
    const config = loadLabConfig();
    expect(config.username).toBe('ps012');
    expect(config.ips.length).toBeGreaterThan(0);
    expect(config.ips).toContain('192.207.64.20');
  });

  it('parses online node telemetry via mocked ssh execFile', async () => {
    execFileMock.mockImplementation(
      (
        _cmd: string,
        _args: string[],
        _opts: unknown,
        cb: (err: Error | null, result: { stdout: string; stderr: string }) => void,
      ) => {
        cb(null, {
          stdout: [
            'NVIDIA GeForce RTX 4090, 45, 4096, 24576, 62',
            '---SPLIT---',
            'Intel(R) Core(TM) i9-14900K CPU @ 3.20GHz',
            '24',
            '65536 16384',
            'up 3 days, 4 hours',
            '28',
          ].join('\n'),
          stderr: '',
        });
      },
    );

    const status = await fetchNodeStatus('10.0.0.1', 'labuser');
    expect(execFileMock).toHaveBeenCalledWith(
      'ssh',
      expect.arrayContaining(['-o', 'BatchMode=yes', 'labuser@10.0.0.1']),
      expect.objectContaining({ timeout: 4000 }),
      expect.any(Function),
    );
    expect(status.status).toBe('online');
    expect(status.cpu).toEqual({ model: 'Intel Core i9-14900K', cores: 24, usagePercent: 28 });
    expect(status.gpus).toEqual([
      {
        model: 'RTX 4090',
        usagePercent: 45,
        memoryUsedMb: 4096,
        memoryTotalMb: 24576,
        temperatureC: 62,
      },
    ]);
    expect(status.ram).toEqual({ totalMb: 65536, usedMb: 16384, usagePercent: 25 });
    expect(status.uptime).toBe('up 3 days, 4 hours');
  });

  it('marks node offline when ssh fails and aggregates cluster summary', async () => {
    process.env.LAB_SSH_USER = 'labuser';
    process.env.LAB_NODES = '10.0.0.2,10.0.0.1';

    execFileMock.mockImplementation(
      (
        _cmd: string,
        args: string[],
        _opts: unknown,
        cb: (err: Error | null, result?: { stdout: string; stderr: string }) => void,
      ) => {
        if (args.includes('labuser@10.0.0.1')) {
          cb(null, {
            stdout: [
              'NVIDIA RTX 3080, 10, 1024, 10240, 48',
              '---SPLIT---',
              'AMD Ryzen 9 7950X',
              '32',
              '32768 8192',
              'up 1 day',
              '5',
            ].join('\n'),
            stderr: '',
          });
        } else {
          cb(new Error('Connection timed out'));
        }
      },
    );

    const summary = await fetchAllNodes(true);
    expect(summary.totalNodes).toBe(2);
    expect(summary.onlineNodes).toBe(1);
    expect(summary.offlineNodes).toBe(1);
    expect(summary.idleNodes).toBe(1);
    expect(summary.busyNodes).toBe(0);
    expect(summary.nodes.map((n) => n.ip)).toEqual(['10.0.0.1', '10.0.0.2']);
    expect(summary.nodes[1].status).toBe('offline');
  });
});
