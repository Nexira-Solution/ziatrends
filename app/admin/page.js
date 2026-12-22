'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatINR } from '@/lib/utils';
import { IndianRupee, ShoppingCart, Package, AlertTriangle } from 'lucide-react';

const INK = '#262025';
const INK_SOFT = '#777078';
const MAROON = '#871C45';
const GOLD = '#D5A64A';
const GOLD_DARK = '#AE7C28';
const LINE = '#EDE7E8';
const PAPER = '#FFFFFF';
const DANGER = '#B42335';

function StatCell({ icon: Icon, label, value, sub, highlight = false }) {
  return (
    <div
      className="p-5 sm:p-6 bg-white rounded-[16px] border border-[#EDE7E8] hover:border-[#D5A64A]/70 shadow-[0_6px_24px_rgba(40,20,30,0.04)] transition-all"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] uppercase tracking-[0.14em] font-semibold" style={{ color: INK_SOFT }}>
          {label}
        </p>
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center border"
          style={{
            background: highlight ? '#F9EFF3' : '#FBF6EA',
            borderColor: highlight ? 'rgba(135,28,69,0.2)' : '#F1D79B',
            color: highlight ? MAROON : GOLD_DARK,
          }}
        >
          <Icon size={15} strokeWidth={1.75} />
        </span>
      </div>
      <p
        className="text-2xl sm:text-[28px] font-bold leading-none font-body"
        style={{ color: highlight ? MAROON : INK }}
      >
        {value}
      </p>
      {sub && <p className="text-xs mt-2" style={{ color: INK_SOFT }}>{sub}</p>}
    </div>
  );
}

function Panel({ title, icon: Icon, children }) {
  return (
    <section
      className="p-5 sm:p-6 bg-white rounded-[16px] border border-[#EDE7E8] shadow-[0_6px_24px_rgba(40,20,30,0.04)]"
    >
      <h2 className="flex items-center gap-2 font-heading font-semibold text-base mb-5 pb-3 border-b border-[#F1EBED]" style={{ color: INK }}>
        {Icon && <Icon size={16} strokeWidth={1.75} style={{ color: GOLD }} />}
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/admin/dashboard')
      .then(async (r) => {
        if (!r.ok) {
          const body = await r.json().catch(() => ({}));
          throw new Error(body.error || `Request failed with status ${r.status}`);
        }
        return r.json();
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load dashboard');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-[#FBF8F8] rounded animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-[#FBF8F8] rounded-[16px] border border-[#EDE7E8] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-white rounded-[16px] border border-[#B42335]/40 shadow-[0_6px_24px_rgba(40,20,30,0.04)]">
        <p className="text-sm font-semibold mb-1" style={{ color: DANGER }}>Failed to load dashboard</p>
        <p className="text-sm" style={{ color: INK }}>{error}</p>
        <p className="text-xs mt-2" style={{ color: INK_SOFT }}>
          If this says &ldquo;Unauthorized&rdquo;, your admin session may have expired — try logging in again.
        </p>
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm" style={{ color: INK_SOFT }}>No dashboard data available.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10.5px] uppercase tracking-[0.22em] font-semibold text-[#AE7C28] block mb-1">
          Business Overview
        </span>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#262025]">
          Dashboard
        </h1>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCell
          icon={IndianRupee}
          label="Today's sales"
          value={formatINR(data.today?.sales ?? 0)}
          sub={`${data.today?.orders ?? 0} orders`}
          highlight
        />
        <StatCell
          icon={IndianRupee}
          label="Weekly sales"
          value={formatINR(data.week?.sales ?? 0)}
          sub={`${data.week?.orders ?? 0} orders`}
        />
        <StatCell
          icon={IndianRupee}
          label="Monthly sales"
          value={formatINR(data.month?.sales ?? 0)}
          sub={`${data.month?.orders ?? 0} orders`}
        />
        <StatCell
          icon={ShoppingCart}
          label="Pending orders"
          value={data.pendingOrders ?? 0}
          sub="Need action"
          highlight={Boolean(data.pendingOrders > 0)}
        />
      </div>

      {/* Sales Trend Chart */}
      <Panel title="Sales Trend (Last 14 Days)">
        {data.trend?.length ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.trend} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={LINE} vertical={false} />
              <XAxis
                dataKey="date"
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: LINE }}
                tick={{ fill: INK_SOFT }}
              />
              <YAxis
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tick={{ fill: INK_SOFT }}
              />
              <Tooltip
                formatter={(v) => formatINR(v)}
                contentStyle={{
                  background: PAPER,
                  border: `1px solid ${LINE}`,
                  borderRadius: 10,
                  fontSize: 12,
                  color: INK,
                  boxShadow: '0 8px 24px rgba(40,20,30,0.08)',
                }}
                labelStyle={{ color: INK_SOFT, fontWeight: 600 }}
                cursor={{ stroke: GOLD, strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <Line
                type="monotone"
                dataKey="sales"
                stroke={MAROON}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: GOLD, stroke: PAPER, strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm" style={{ color: INK_SOFT }}>No trend data available.</p>
        )}
      </Panel>

      {/* Bottom Panels */}
      <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
        <Panel title="Top Selling Products" icon={Package}>
          {data.topProducts?.length ? (
            <ul className="divide-y divide-[#F1EBED]">
              {data.topProducts.map((p) => (
                <li
                  key={p._id}
                  className="flex justify-between items-center gap-3 py-3 text-sm"
                >
                  <span className="truncate font-medium" style={{ color: INK }}>{p.name}</span>
                  <span className="shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F9EFF3] text-[#871C45]">
                    {p.soldCount} sold
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm" style={{ color: INK_SOFT }}>No product data yet.</p>
          )}
        </Panel>

        <Panel title="Low Stock Alert" icon={AlertTriangle}>
          {!data.lowStock || data.lowStock.length === 0 ? (
            <p className="text-sm" style={{ color: INK_SOFT }}>All good — no low stock items.</p>
          ) : (
            <ul className="divide-y divide-[#F1EBED]">
              {data.lowStock.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between py-3 text-sm font-medium"
                  style={{ color: INK }}
                >
                  <span className="truncate">{p.name}</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FBF6EA] text-[#AE7C28] border border-[#F1D79B]">
                    Low stock
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
