import { useState } from 'react';
import {
  ArrowPathIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  Squares2X2Icon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';
import { ClusterStatsBar } from '@/components/cluster/ClusterStatsBar';
import { NodeCard } from '@/components/cluster/NodeCard';
import { NodeTableRow } from '@/components/cluster/NodeTableRow';
import { Container } from '@/components/layout/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { Section } from '@/components/layout/Section';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLabCluster, type FilterStatus, type SortField } from '@/hooks/useLabCluster';
import { useLocale } from '@/hooks/useLocale';
import { formatDateTime } from '@/lib/dates';

export default function LabPcsPage() {
  const { locale, t } = useLocale();
  const tr = (key: string, en: string, th: string) =>
    t ? t(key, locale === 'th' ? th : en) : locale === 'th' ? th : en;

  const pageTitle = tr('labPcs.title', 'Lab Workstations', 'เครื่องเวิร์กสเตชันในแล็บ');
  const pageDescription = tr(
    'labPcs.description',
    'Real-time CPU and GPU hardware status, temperature, and compute load across workstations in the lab.',
    'ตรวจสอบสถานะการทำงาน หน่วยประมวลผล CPU และการ์ดจอ GPU แบบเรียลไทม์ของเครื่องคอมพิวเตอร์ในห้องปฏิบัติการ',
  );
  useDocumentTitle(pageTitle, pageDescription);

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(15);

  const cluster = useLabCluster(autoRefreshInterval) as ReturnType<typeof useLabCluster> & {
    isStale?: boolean;
  };
  const {
    data,
    nodes,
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
  } = cluster;

  const filterOptions: Array<{ id: FilterStatus; label: string; count?: number }> = [
    { id: 'all', label: tr('labPcs.allNodes', 'All Nodes', 'ทั้งหมด'), count: data?.totalNodes },
    { id: 'idle', label: tr('labPcs.idleNodes', 'Available (Idle)', 'ว่าง (พร้อมใช้)'), count: data?.idleNodes },
    { id: 'busy', label: tr('labPcs.busyNodes', 'In Use (Busy)', 'กำลังประมวลผล'), count: data?.busyNodes },
    { id: 'offline', label: tr('labPcs.offlineNodes', 'Offline', 'ออฟไลน์'), count: data?.offlineNodes },
  ];

  const lastUpdatedFormatted = data?.timestamp ? formatDateTime(data.timestamp, locale) : '';

  return (
    <>
      <PageHeader
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="inline-flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-ink shadow-sm transition hover:bg-canvas disabled:opacity-60"
              disabled={refreshing || loading}
              onClick={refresh}
              type="button"
            >
              <ArrowPathIcon
                aria-hidden="true"
                className={`size-4 ${refreshing ? 'animate-spin text-brand motion-reduce:animate-none' : ''}`}
              />
              <span>
                {refreshing
                  ? tr('actions.refreshing', 'Refreshing...', 'กำลังดึงข้อมูล...')
                  : tr('actions.refresh', 'Refresh', 'รีเฟรช')}
              </span>
            </button>
          </div>
        }
        description={pageDescription}
        eyebrow={tr('labPcs.eyebrow', 'Computing Infrastructure', 'โครงสร้างพื้นฐานการคำนวณ')}
        title={pageTitle}
      />

      <Section>
        <Container>
          <div className="space-y-6">
            {data && <ClusterStatsBar summary={data} />}

            {error && (
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300"
                role="alert"
              >
                <div className="flex items-center gap-2">
                  <ExclamationTriangleIcon aria-hidden="true" className="size-5 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
                <button
                  className="rounded bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                  onClick={refresh}
                  type="button"
                >
                  {tr('actions.retry', 'Retry', 'ลองใหม่')}
                </button>
              </div>
            )}

            {isStale && !error && (
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300"
                role="status"
              >
                <div className="flex items-center gap-2">
                  <ExclamationTriangleIcon aria-hidden="true" className="size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>
                    {tr(
                      'labPcs.staleNotice',
                      'Live cluster API is currently unreachable. Showing the latest cached status snapshot.',
                      'ไม่สามารถเชื่อมต่อ API สถานะสดได้ในขณะนี้ กำลังแสดงข้อมูลล่าสุดที่บันทึกไว้',
                    )}
                  </span>
                </div>
                <button
                  className="rounded bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                  onClick={refresh}
                  type="button"
                >
                  {tr('actions.retry', 'Retry', 'ลองใหม่')}
                </button>
              </div>
            )}

            <div className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <MagnifyingGlassIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                />
                <input
                  aria-label={tr('labPcs.searchLabel', 'Search workstations', 'ค้นหาเครื่องเวิร์กสเตชัน')}
                  className="w-full rounded-control border border-line bg-canvas py-2 pl-9 pr-10 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tr(
                    'labPcs.searchPlaceholder',
                    'Search by IP, GPU model (e.g. 5070), or CPU...',
                    'ค้นหา IP, รุ่น GPU (เช่น 5070), หรือ CPU...',
                  )}
                  type="text"
                  value={search}
                />
                {search && (
                  <button
                    aria-label={tr('accessibility.clearSearch', 'Clear search', 'ล้างคำค้นหา')}
                    className="absolute right-1 top-1/2 grid min-h-8 min-w-8 -translate-y-1/2 place-items-center rounded text-xs text-muted hover:text-ink"
                    onClick={() => setSearch('')}
                    type="button"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {filterOptions.map((opt) => (
                  <button
                    aria-pressed={filter === opt.id}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                      filter === opt.id
                        ? 'bg-brand text-white shadow-sm dark:text-slate-950'
                        : 'border border-line bg-canvas text-muted hover:bg-surface hover:text-ink'
                    }`}
                    key={opt.id}
                    onClick={() => setFilter(opt.id)}
                    type="button"
                  >
                    <span>{opt.label}</span>
                    {opt.count !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          filter === opt.id
                            ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
                            : 'bg-line text-muted'
                        }`}
                      >
                        {opt.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-line/60 pt-2 lg:border-t-0 lg:pt-0">
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <label className="shrink-0" htmlFor="sort-select">
                    {tr('labPcs.sortLabel', 'Sort:', 'เรียง:')}
                  </label>
                  <select
                    className="rounded-control border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    id="sort-select"
                    onChange={(e) => setSort(e.target.value as SortField)}
                    value={sort}
                  >
                    <option value="ip">{tr('labPcs.sortIp', 'IP Address (Asc)', 'IP Address (ตามลำดับ)')}</option>
                    <option value="gpu-desc">{tr('labPcs.sortGpu', 'Highest GPU Usage', 'GPU โหลดสูงสุด')}</option>
                    <option value="cpu-desc">{tr('labPcs.sortCpu', 'Highest CPU Usage', 'CPU โหลดสูงสุด')}</option>
                    <option value="temp-desc">{tr('labPcs.sortTemp', 'Highest GPU Temp', 'อุณหภูมิ GPU สูงสุด')}</option>
                    <option value="status">{tr('labPcs.sortStatus', 'Status', 'สถานะเครื่อง')}</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <label className="shrink-0" htmlFor="refresh-select">
                    {tr('labPcs.autoLabel', 'Auto:', 'อัปเดต:')}
                  </label>
                  <select
                    className="rounded-control border border-line bg-canvas px-2 py-1.5 text-xs font-medium text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    id="refresh-select"
                    onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
                    value={autoRefreshInterval}
                  >
                    <option value={10}>10s</option>
                    <option value={15}>15s</option>
                    <option value={30}>30s</option>
                    <option value={60}>60s</option>
                    <option value={0}>{tr('labPcs.autoOff', 'Off', 'ปิด')}</option>
                  </select>
                </div>

                <div className="flex items-center rounded-control border border-line bg-canvas p-0.5">
                  <button
                    aria-label={tr('accessibility.gridView', 'Grid view', 'แสดงแบบการ์ด')}
                    aria-pressed={viewMode === 'grid'}
                    className={`rounded p-1.5 transition ${
                      viewMode === 'grid' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
                    }`}
                    onClick={() => setViewMode('grid')}
                    title={tr('accessibility.gridView', 'Grid view', 'แสดงแบบการ์ด')}
                    type="button"
                  >
                    <Squares2X2Icon aria-hidden="true" className="size-4" />
                  </button>
                  <button
                    aria-label={tr('accessibility.tableView', 'Table view', 'แสดงแบบตาราง')}
                    aria-pressed={viewMode === 'table'}
                    className={`rounded p-1.5 transition ${
                      viewMode === 'table' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
                    }`}
                    onClick={() => setViewMode('table')}
                    title={tr('accessibility.tableView', 'Table view', 'แสดงแบบตาราง')}
                    type="button"
                  >
                    <TableCellsIcon aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted">
              <div>
                {tr('labPcs.showingPrefix', 'Showing', 'แสดง')}{' '}
                <strong className="text-ink">{nodes.length}</strong>{' '}
                {tr('labPcs.showingOf', 'of', 'จาก')}{' '}
                <strong className="text-ink">{data?.totalNodes || 0}</strong>{' '}
                {tr('labPcs.showingSuffix', 'workstations', 'เครื่อง')}
              </div>
              {lastUpdatedFormatted && (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1">
                    <span
                      className={`size-2 rounded-full ${
                        refreshing ? 'animate-ping bg-amber-500 motion-reduce:animate-none' : 'bg-emerald-500'
                      }`}
                    />
                    <span>{tr('labPcs.dataGrabbed', 'Data grabbed:', 'ดึงข้อมูลเมื่อ:')}</span>
                    <strong className="font-mono text-ink">{lastUpdatedFormatted}</strong>
                  </span>
                </div>
              )}
            </div>

            {loading ? (
              <div className="py-16">
                <LoadingState />
              </div>
            ) : nodes.length === 0 ? (
              <EmptyState
                description={
                  search
                    ? tr(
                        'labPcs.emptySearchDescription',
                        'No machines matched your search query "{search}"',
                        'ไม่พบเครื่องที่ตรงกับการค้นหา "{search}"',
                      ).replace('{search}', search)
                    : tr(
                        'labPcs.emptyFilterDescription',
                        'No workstations currently match the selected filter.',
                        'ไม่มีเครื่องในสถานะนี้',
                      )
                }
                title={tr('labPcs.emptyTitle', 'No workstations found', 'ไม่พบเครื่องที่ตรงกับเงื่อนไข')}
              />
            ) : viewMode === 'grid' ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {nodes.map((node) => (
                  <NodeCard key={node.ip} node={node} />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-card border border-line bg-surface shadow-card">
                <table
                  aria-label={tr('labPcs.tableLabel', 'Lab workstations status table', 'ตารางแสดงสถานะเครื่องเวิร์กสเตชันในแล็บ')}
                  className="w-full border-collapse text-left text-sm"
                >
                  <thead>
                    <tr className="border-b border-line bg-canvas/60 text-xs font-semibold uppercase tracking-wider text-muted">
                      <th className="px-4 py-3" scope="col">
                        {tr('labPcs.colIp', 'IP Address', 'IP Address')}
                      </th>
                      <th className="px-3 py-3" scope="col">
                        {tr('labPcs.colStatus', 'Status', 'สถานะ')}
                      </th>
                      <th className="px-3 py-3" scope="col">
                        {tr('labPcs.colCpuModel', 'CPU Model', 'รุ่น CPU')}
                      </th>
                      <th className="px-3 py-3" scope="col">
                        {tr('labPcs.colCpuLoad', 'CPU Load', 'โหลด CPU')}
                      </th>
                      <th className="px-3 py-3" scope="col">
                        {tr('labPcs.colGpuModel', 'GPU Model', 'รุ่น GPU')}
                      </th>
                      <th className="px-3 py-3" scope="col">
                        {tr('labPcs.colGpuLoad', 'GPU Load', 'โหลด GPU')}
                      </th>
                      <th className="px-3 py-3" scope="col">
                        {tr('labPcs.colTemp', 'Temp', 'ความร้อน')}
                      </th>
                      <th className="px-3 py-3" scope="col">
                        {tr('labPcs.colRam', 'RAM', 'RAM')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/40">
                    {nodes.map((node) => (
                      <NodeTableRow key={node.ip} node={node} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Container>
      </Section>
    </>
  );
}
