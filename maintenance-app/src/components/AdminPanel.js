import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import * as XLSX from 'xlsx';

const EMPTY_FORM = { unit: '', block: 'A', type: 'Maintenance', amount: '', remarks: '', status: 'pending' };
const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast toast-${type}`}>{msg}</div>;
}

function RecordModal({ record, onClose, onSave }) {
  const [form, setForm] = useState(record || EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const isEdit = !!record?.id;

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.unit.trim()) return;
    setSaving(true);
    const payload = { ...form, amount: parseFloat(form.amount) || 0 };
    let error;
    if (isEdit) {
      ({ error } = await supabase.from('maintenance_records').update(payload).eq('id', record.id));
    } else {
      ({ error } = await supabase.from('maintenance_records').insert(payload));
    }
    setSaving(false);
    if (!error) onSave(isEdit ? 'Record updated' : 'Record added');
    else onSave(null, error.message);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">{isEdit ? 'Edit record' : 'Add new record'}</h2>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Unit number *</label>
            <input className="form-input" value={form.unit} onChange={e => set('unit', e.target.value)} placeholder="e.g. A-101" />
          </div>
          <div className="form-group">
            <label className="form-label">Block *</label>
            <select className="form-select" value={form.block} onChange={e => set('block', e.target.value)}>
              <option>A</option>
              <option>B</option>
              <option>Shops</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)}>
              <option>Maintenance</option>
              <option>Transfer</option>
              <option>Penalty</option>
              <option>Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input className="form-input" type="number" min="0" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="pending">Pending</option>
              <option value="paid">Fully paid</option>
              <option value="check">Needs check</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Remarks</label>
            <input className="form-input" value={form.remarks} onChange={e => set('remarks', e.target.value)} placeholder="e.g. June-26" />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.unit.trim()}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add record'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ msg, onConfirm, onClose }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">Confirm action</h2>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{msg}</p>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [blockFilter, setBlockFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchRecords = useCallback(async () => {
    const { data } = await supabase.from('maintenance_records').select('*').order('block').order('unit');
    setRecords(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const handleSave = async (successMsg, errMsg) => {
    setModal(null);
    if (successMsg) { showToast(successMsg); fetchRecords(); }
    else showToast(errMsg || 'Something went wrong', 'error');
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from('maintenance_records').delete().eq('id', id);
    setConfirmDelete(null);
    if (!error) { showToast('Record deleted'); fetchRecords(); }
    else showToast(error.message, 'error');
  };

  const handleMarkPaid = async (id) => {
    const { error } = await supabase.from('maintenance_records')
      .update({ status: 'paid', amount: 0, remarks: 'Fully Paid' })
      .eq('id', id);
    if (!error) { showToast('Marked as paid ✓'); fetchRecords(); }
    else showToast(error.message, 'error');
  };

  const handleExport = () => {
    const rows = records.map(r => ({
      Unit: r.unit,
      Block: r.block,
      Type: r.type,
      'Amount (₹)': r.amount,
      Status: r.status,
      Remarks: r.remarks || '',
      'Last Updated': new Date(r.updated_at).toLocaleDateString('en-IN'),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Maintenance');

    // Summary sheet
    const summary = [
      { Block: 'A Block', 'Pending Amount': records.filter(r=>r.block==='A'&&r.status==='pending').reduce((s,r)=>s+Number(r.amount),0) },
      { Block: 'B Block', 'Pending Amount': records.filter(r=>r.block==='B'&&r.status==='pending').reduce((s,r)=>s+Number(r.amount),0) },
      { Block: 'Shops/FF', 'Pending Amount': records.filter(r=>r.block==='Shops'&&r.status==='pending').reduce((s,r)=>s+Number(r.amount),0) },
      { Block: 'TOTAL', 'Pending Amount': records.filter(r=>r.status==='pending').reduce((s,r)=>s+Number(r.amount),0) },
    ];
    const ws2 = XLSX.utils.json_to_sheet(summary);
    XLSX.utils.book_append_sheet(wb, ws2, 'Summary');
    XLSX.writeFile(wb, `Avaneesh_Maintenance_${new Date().toISOString().slice(0,10)}.xlsx`);
    showToast('Excel exported!');
  };

  let filtered = records;
  if (blockFilter !== 'all') filtered = filtered.filter(r => r.block === blockFilter);
  if (statusFilter !== 'all') filtered = filtered.filter(r => r.status === statusFilter);
  if (search) filtered = filtered.filter(r => r.unit.toLowerCase().includes(search.toLowerCase()) || (r.remarks||'').toLowerCase().includes(search.toLowerCase()));

  const totalPending = records.filter(r=>r.status==='pending').reduce((s,r)=>s+Number(r.amount),0);

  if (loading) return <div className="loading">Loading…</div>;

  return (
    <div>
      <div className="admin-header">
        <h2>Admin panel</h2>
        <p>Manage all maintenance records — changes reflect on the public dashboard instantly.</p>
      </div>

      <div className="kpi-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="kpi-card">
          <p className="kpi-label">Total records</p>
          <p className="kpi-val blue">{records.length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Pending</p>
          <p className="kpi-val red">{records.filter(r=>r.status==='pending').length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Fully paid</p>
          <p className="kpi-val green">{records.filter(r=>r.status==='paid').length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Total dues</p>
          <p className="kpi-val red">{fmt(totalPending)}</p>
        </div>
      </div>

      <div className="section-header">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            className="search-input"
            style={{ width: 200 }}
            placeholder="Search unit or remarks…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select className="filter" value={blockFilter} onChange={e => setBlockFilter(e.target.value)}>
            <option value="all">All blocks</option>
            <option value="A">A block</option>
            <option value="B">B block</option>
            <option value="Shops">Shops/FF</option>
          </select>
          <select className="filter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="check">Needs check</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost" onClick={handleExport}>⬇ Export Excel</button>
          <button className="btn btn-primary" onClick={() => setModal({ record: null })}>+ Add record</button>
        </div>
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="empty">No records found</td></tr>
            ) : filtered.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{r.unit}</td>
                <td><span className="badge badge-gray">{r.block}</span></td>
                <td style={{ color: 'var(--text-secondary)' }}>{r.type}</td>
                <td className={`amount ${r.amount>=50000?'high':r.amount>=10000?'mid':''}`}>
                  {r.amount > 0 ? fmt(r.amount) : '—'}
                </td>
                <td>
                  <span className={`badge ${r.status==='pending'?'badge-red':r.status==='paid'?'badge-green':'badge-amber'}`}>
                    {r.status === 'pending' ? 'Pending' : r.status === 'paid' ? 'Paid' : 'Check'}
                  </span>
                </td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.remarks || '—'}</td>
                <td>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {r.status !== 'paid' && (
                      <button className="btn btn-success btn-sm" onClick={() => handleMarkPaid(r.id)} title="Mark as paid">✓ Paid</button>
                    )}
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal({ record: r })}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(r)}>Del</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <RecordModal
          record={modal.record}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {confirmDelete && (
        <ConfirmModal
          msg={`Delete record for ${confirmDelete.unit}? This cannot be undone.`}
          onConfirm={() => handleDelete(confirmDelete.id)}
          onClose={() => setConfirmDelete(null)}
        />
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
