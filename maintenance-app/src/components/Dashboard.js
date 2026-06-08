import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const STATUS_META = {
  pending: { label: 'Pending', cls: 'badge-red' },
  paid:    { label: 'Fully paid', cls: 'badge-green' },
  check:   { label: 'Needs check', cls: 'badge-amber' },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e0d8', borderRadius: 6, padding: '8px 12px', fontSize: 12 }}>
      <p style={{ fontWeight: 600, marginBottom: 2 }}>{label}</p>
      <p style={{ color: '#185FA5' }}>{fmt(payload[0].value)}</p>
    </div>
  );
};

export default function Dashboard({ isAdmin, onAdminClick }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [block, setBlock] = useState('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('unit');

  useEffect(() => {
    fetchRecords();
    const ch = supabase
      .channel('records')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_records' }, fetchRecords)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  const fetchRecords = async () => {
    const { data } = await supabase.from('maintenance_records').select('*').order('unit');
    setRecords(data || []);
    setLoading(false);
  };

  const pending = records.filter(r => r.status === 'pending');
  const totalPending = pending.reduce((s, r) => s + Number(r.amount), 0);
  const aTotal = records.filter(r => r.block === 'A' && r.status === 'pending').reduce((s,r) => s + Number(r.amount), 0);
  const bTotal = records.filter(r => r.block === 'B' && r.status === 'pending').reduce((s,r) => s + Number(r.amount), 0);
  const sTotal = records.filter(r => r.block === 'Shops' && r.status === 'pending').reduce((s,r) => s + Number(r.amount), 0);

  const blockData = [
    { name: 'A block', amount: aTotal, color: '#378ADD' },
    { name: 'B block', amount: bTotal, color: '#D4537E' },
    { name: 'Shops/FF', amount: sTotal, color: '#BA7517' },
  ];

  const topDefaulters = [...records]
    .filter(r => r.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);

  let filtered = records;
  if (block !== 'all') filtered = filtered.filter(r => r.block === block);
  if (statusFilter !== 'all') filtered = filtered.filter(r => r.status === statusFilter);
  if (search) filtered = filtered.filter(r => r.unit.toLowerCase().includes(search.toLowerCase()));
  if (sortBy === 'amount-desc') filtered = [...filtered].sort((a, b) => b.amount - a.amount);
  else if (sortBy === 'amount-asc') filtered = [...filtered].sort((a, b) => a.amount - b.amount);

  if (loading) return <div className="loading">Loading records…</div>;

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <p className="kpi-label">Total pending</p>
          <p className="kpi-val red">{fmt(totalPending)}</p>
          <p className="kpi-sub">{pending.length} units outstanding</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">A block</p>
          <p className="kpi-val amber">{fmt(aTotal)}</p>
          <p className="kpi-sub">{records.filter(r=>r.block==='A'&&r.status==='pending').length} units pending</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">B block</p>
          <p className="kpi-val red">{fmt(bTotal)}</p>
          <p className="kpi-sub">{records.filter(r=>r.block==='B'&&r.status==='pending').length} units pending</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Shops / FF</p>
          <p className="kpi-val amber">{fmt(sTotal)}</p>
          <p className="kpi-sub">{records.filter(r=>r.block==='Shops'&&r.status==='pending').length} units pending</p>
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <p className="chart-title">Pending by block</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={blockData} barSize={36}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => '₹'+(v/1000)+'K'} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="amount" radius={[4,4,0,0]}>
                {blockData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <p className="chart-title">Top defaulters</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={topDefaulters} layout="vertical" barSize={16}>
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => '₹'+(v/1000)+'K'} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="unit" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="amount" radius={[0,4,4,0]}>
                {topDefaulters.map((r, i) => (
                  <Cell key={i} fill={r.amount >= 50000 ? '#A32D2D' : r.amount >= 25000 ? '#D85A30' : '#BA7517'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="section-header">
        <div className="tabs" style={{ margin: 0, border: 'none' }}>
          {['all','A','B','Shops'].map(b => (
            <button key={b} className={`tab-btn ${block===b?'active':''}`} onClick={() => setBlock(b)}>
              {b === 'all' ? 'All units' : b === 'Shops' ? 'Shops/FF' : `${b} block`}
            </button>
          ))}
        </div>
        {isAdmin && (
          <button className="btn btn-primary btn-sm" onClick={onAdminClick}>
            + Manage records
          </button>
        )}
      </div>

      <div className="table-toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="Search unit…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All status</option>
          <option value="pending">Pending</option>
          <option value="paid">Fully paid</option>
          <option value="check">Needs check</option>
        </select>
        <select className="filter" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="unit">Sort: unit</option>
          <option value="amount-desc">Amount ↓</option>
          <option value="amount-asc">Amount ↑</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Unit</th>
              <th>Block</th>
              <th>Type</th>
              <th style={{ textAlign: 'right' }}>Amount</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="empty">No records found</td></tr>
            ) : filtered.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{r.unit}</td>
                <td><span className="badge badge-gray">{r.block}</span></td>
                <td style={{ color: 'var(--text-secondary)' }}>{r.type}</td>
                <td className={`amount ${r.amount>=50000?'high':r.amount>=10000?'mid':''}`}>
                  {r.amount > 0 ? fmt(r.amount) : '—'}
                </td>
                <td>
                  <span className={`badge ${STATUS_META[r.status]?.cls}`}>
                    {STATUS_META[r.status]?.label}
                  </span>
                </td>
                <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{r.remarks || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
