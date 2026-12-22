'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Ruler } from 'lucide-react';
import { normalizeSizeChart, getDisplayableRows } from '@/lib/sizeChart';

export default function SizeChartModal({
  sizeChart = null,
  category = null,
  productName = '',
  availableSizes = [],
  onClose,
}) {
  const chart = normalizeSizeChart(sizeChart, category);
  const columns = Array.isArray(chart.columns) && chart.columns.length > 0 ? chart.columns : ['Size'];
  const measurementCols = columns.slice(1);
  const availableSizeSet = new Set(
    (Array.isArray(availableSizes) ? availableSizes : [])
      .map((size) => String(size || '').trim().toLowerCase())
      .filter(Boolean)
  );
  const chartRows = getDisplayableRows(chart);
  const rows = chartRows.filter((row) =>
    availableSizeSet.has(String(row.size || '').trim().toLowerCase())
  );
  const categoryLabel = chart.category || category?.name || 'Product';
  const unitLabel = chart.unit === 'cm' ? 'CM' : 'Inches';

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!chart.enabled) return null;

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[10000] flex items-center justify-center p-2.5 sm:p-4 md:p-6 zia-modal-overlay animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-chart-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg sm:max-w-xl md:max-w-4xl max-h-[92vh] flex flex-col zia-modal overflow-hidden mx-1 sm:mx-0"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[#EDE7E8] bg-white">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-9 h-9 rounded-full bg-[#F8EDF1] border border-[#D5A64A]/40 flex items-center justify-center text-[#871C45] shrink-0">
              <Ruler size={16} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h2 id="size-chart-title" className="font-heading font-bold text-base sm:text-xl text-[#292329] truncate">
                {categoryLabel} Size Chart
              </h2>
              <p className="text-[11px] sm:text-xs text-[#777078] truncate">
                {productName ? `${productName} · ` : ''}Measurements in {unitLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#777078] hover:text-[#871C45] hover:bg-[#F8EDF1] transition-all cursor-pointer shrink-0"
            aria-label="Close size chart"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 no-scrollbar space-y-4">
          {rows.length > 0 ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#292329] truncate">
                  {categoryLabel} Measurements
                </p>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F8EDF1] text-[#871C45] border border-[#871C45]/15 text-[11px] font-semibold tracking-wide shrink-0">
                  Unit: {unitLabel}
                </span>
              </div>

              <div className="overflow-hidden rounded-[12px] border border-[#EDE7E8]">
                <table className="w-full table-fixed text-xs sm:text-sm">
                  <thead className="bg-[#F8EDF1] text-[#871C45] uppercase tracking-wider font-semibold border-b border-[#EDE7E8]">
                    <tr>
                      <th className="w-[64px] sm:w-[92px] py-2.5 sm:py-3 px-1 sm:px-2 text-center align-middle border-r border-[#EDE7E8]">
                        {columns[0] || 'Size'}
                      </th>
                      {measurementCols.map((col) => (
                        <th
                          key={col}
                          className="py-2.5 sm:py-3 px-1 sm:px-2 text-[9px] sm:text-xs text-center align-middle leading-tight tracking-normal sm:tracking-wider whitespace-normal break-all border-r border-[#EDE7E8] last:border-r-0"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE7E8] bg-white">
                    {rows.map((row, idx) => (
                      <tr
                        key={`${row.size}-${idx}`}
                        className="hover:bg-[#FAF8F9] transition-colors font-medium text-[#292329]"
                      >
                        <td className="py-2.5 sm:py-3 px-1 sm:px-2 text-center font-bold text-[#871C45] whitespace-nowrap border-r border-[#EDE7E8]">
                          <span>{row.size}</span>
                        </td>
                        {measurementCols.map((col) => {
                          const rawVal = row.measurements?.[col];
                          const hasVal = rawVal !== undefined && rawVal !== null && String(rawVal).trim() !== '';
                          return (
                            <td
                              key={col}
                              className="py-2.5 sm:py-3 px-1 sm:px-2 text-center whitespace-normal break-words border-r border-[#EDE7E8] last:border-r-0 text-[#292329]"
                            >
                              {hasVal ? String(rawVal) : '—'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-[11px] text-[#777078]">
                All measurements are in {unitLabel.toLowerCase()} ({chart.unit === 'cm' ? 'centimeters' : 'inches'}) as configured for this garment.
              </p>
            </>
          ) : (
            <div className="rounded-[12px] border border-[#EDE7E8] bg-[#FAF8F9] px-4 py-5 text-sm text-[#777078]">
              <p className="font-semibold text-[#292329]">
                {chartRows.length > 0
                  ? 'No available sizes for this product.'
                  : 'Size chart configuration is incomplete.'}
              </p>
              {chartRows.length === 0 && (
                <p className="mt-1">
                  Add measurement columns and at least one selected size with measurements in the admin product editor.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-[#EDE7E8] bg-white flex items-center justify-between gap-3">
          <p className="text-[11px] text-[#777078] truncate">
            {categoryLabel} · Sizing provided by ZIA TRENDS.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="btn-primary py-2 px-5 text-xs uppercase tracking-[0.12em] shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
