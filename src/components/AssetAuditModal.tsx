import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Search } from 'lucide-react';
import {
  runAssetAudit,
  type AssetAuditReport,
} from '../data/assetManifest';
import { ID_TEXT } from '../i18n/id';
import { HotelModal } from './HotelModal';

interface AssetAuditModalProps {
  open: boolean;
  onClose: () => void;
}

type AuditTab = 'cg' | 'vo';

export function AssetAuditModal({ open, onClose }: AssetAuditModalProps) {
  const [report, setReport] = useState<AssetAuditReport | null>(null);
  const [scanning, setScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<AuditTab>('cg');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const performScan = useCallback(async () => {
    setScanning(true);
    try {
      const result = await runAssetAudit();
      setReport(result);
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    if (open && !report && !scanning) {
      void performScan();
    }
  }, [open, report, scanning, performScan]);

  const missingList = useMemo(() => {
    if (!report) return [];
    const base = activeTab === 'cg' ? report.missingCgs : report.missingVos;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((filename) => filename.toLowerCase().includes(q));
  }, [activeTab, report, searchQuery]);

  const handleCopyMissing = async () => {
    if (!report) return;
    const text = [
      `# Missing CG (.png) -> /public/assets/images/ (${report.missingCgs.length}/${report.cgTotal})`,
      ...report.missingCgs,
      '',
      `# Missing VO (.mp3) -> /public/assets/audio/ (${report.missingVos.length}/${report.voTotal})`,
      ...report.missingVos,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted iframe contexts
    }
  };

  return (
    <HotelModal
      open={open}
      title={ID_TEXT.modals.assetAuditTitle}
      subtitle={ID_TEXT.modals.assetAuditSubtitle}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-col gap-4">
        {/* Top Metrics */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1 rounded-md border border-[#3C3128] bg-[#1B1512] p-3.5">
            <span className="text-xs text-[#B8AB9B]">Gambar CG (.png)</span>
            <div className="flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-lg font-semibold text-[#FAF4EB]">
                {report ? `${report.cgFound}/${report.cgTotal}` : '—'}
              </span>
              <span className="text-xs text-[#D8B070]">
                {report ? `Missing: ${report.cgMissing}` : 'Menunggu scan'}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#8E8071]">
              /public/assets/images/
            </span>
          </div>

          <div className="flex flex-col gap-1 rounded-md border border-[#3C3128] bg-[#1B1512] p-3.5">
            <span className="text-xs text-[#B8AB9B]">Audio VO (.mp3)</span>
            <div className="flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-lg font-semibold text-[#FAF4EB]">
                {report ? `${report.voFound}/${report.voTotal}` : '—'}
              </span>
              <span className="text-xs text-[#D8B070]">
                {report ? `Missing: ${report.voMissing}` : 'Menunggu scan'}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#8E8071]">
              /public/assets/audio/
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#342A23] py-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={activeTab === 'cg'}
              onClick={() => setActiveTab('cg')}
              className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'cg'
                  ? 'border-[#C89E5C] bg-[#302619] text-[#F5D69E]'
                  : 'border-[#3C3128] bg-[#1B1512] text-[#C9BCAC] hover:border-[#6A5748]'
              }`}
            >
              CG Missing {report ? `(${report.cgMissing})` : ''}
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'vo'}
              onClick={() => setActiveTab('vo')}
              className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'vo'
                  ? 'border-[#C89E5C] bg-[#302619] text-[#F5D69E]'
                  : 'border-[#3C3128] bg-[#1B1512] text-[#C9BCAC] hover:border-[#6A5748]'
              }`}
            >
              VO Missing {report ? `(${report.voMissing})` : ''}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!report || scanning}
              onClick={handleCopyMissing}
              className="flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#3C3128] px-3 py-1.5 text-xs font-medium text-[#D7CBB9] transition-colors hover:border-[#C89E5C] hover:text-[#F3ECE1] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#89BEB9]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>
                {copied
                  ? ID_TEXT.modals.assetAuditCopied
                  : ID_TEXT.modals.assetAuditCopyMissing}
              </span>
            </button>

            <button
              type="button"
              disabled={scanning}
              onClick={() => void performScan()}
              className="flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#C89E5C] px-3 py-1.5 text-xs font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${scanning ? 'animate-spin' : ''}`}
              />
              <span>
                {scanning
                  ? ID_TEXT.modals.assetAuditScanning
                  : ID_TEXT.modals.assetAuditRescan}
              </span>
            </button>
          </div>
        </div>

        {/* Search */}
        <label className="relative flex items-center">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#8E8071]"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Cari nama file ${activeTab === 'cg' ? '.png' : '.mp3'}...`}
            className="min-h-[38px] w-full rounded-md border border-[#3C3128] bg-[#181310] pl-9 pr-3 py-1.5 text-xs text-[#F3ECE1] placeholder:text-[#7D7063] focus:border-[#C89E5C] focus:outline-none"
          />
        </label>

        {/* Missing Files List */}
        {scanning && !report ? (
          <p className="py-6 text-center text-xs text-[#B8AB9B]">
            {ID_TEXT.modals.assetAuditScanning}
          </p>
        ) : missingList.length === 0 ? (
          <p className="rounded-md border border-[#334440] bg-[#19201E] px-4 py-4 text-center text-xs text-[#9FD1CA]">
            {searchQuery.trim()
              ? 'Tidak ada file missing yang cocok dengan pencarian.'
              : ID_TEXT.modals.assetAuditAllPresent}
          </p>
        ) : (
          <ul className="grid max-h-[300px] grid-cols-1 gap-1.5 overflow-y-auto rounded-md border border-[#342A23] bg-[#181310] p-2.5 sm:grid-cols-2">
            {missingList.map((filename) => (
              <li
                key={filename}
                className="truncate rounded bg-[#211B17] px-2.5 py-1.5 font-mono text-[11px] text-[#E6D9C7]"
                title={filename}
              >
                {filename}
              </li>
            ))}
          </ul>
        )}
      </div>
    </HotelModal>
  );
}
