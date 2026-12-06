import { z } from 'zod';

export const gpuInfoSchema = z.object({
  model: z.string(),
  usagePercent: z.number().min(0).max(100),
  memoryUsedMb: z.number().nonnegative(),
  memoryTotalMb: z.number().nonnegative(),
  temperatureC: z.number(),
});

export const nodeStatusSchema = z.object({
  ip: z.string().min(1),
  status: z.enum(['online', 'offline']),
  lastUpdated: z.string().min(1),
  error: z.string().optional(),
  cpu: z
    .object({
      model: z.string(),
      cores: z.number().int().positive(),
      usagePercent: z.number().min(0).max(100),
    })
    .optional(),
  gpus: z.array(gpuInfoSchema).optional(),
  ram: z
    .object({
      totalMb: z.number().nonnegative(),
      usedMb: z.number().nonnegative(),
      usagePercent: z.number().min(0).max(100),
    })
    .optional(),
  uptime: z.string().optional(),
});

export const labClusterSummarySchema = z.object({
  timestamp: z.string().min(1),
  fetchDurationMs: z.number().nonnegative().optional(),
  totalNodes: z.number().int().nonnegative(),
  onlineNodes: z.number().int().nonnegative(),
  offlineNodes: z.number().int().nonnegative(),
  totalGpus: z.number().int().nonnegative(),
  avgGpuUsagePercent: z.number().min(0).max(100),
  avgCpuUsagePercent: z.number().min(0).max(100),
  busyNodes: z.number().int().nonnegative(),
  idleNodes: z.number().int().nonnegative(),
  nodes: z.array(nodeStatusSchema),
});
