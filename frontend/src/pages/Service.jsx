import React, { useState, useEffect, useCallback } from 'react';
import { addService, getServices } from '../api';
import CustomerSearch from '../components/CustomerSearch';

const emptySpareRow = () => ({ spareName: '', price: '', quantity: 1 });

export default function Service() {
  const [form, setForm] = useState({
    customerId: '', customerName: '', vehicleName: '',
    kmRun: '', serviceType: '', labourCost: '', paidAmount: '', serviceDate: ''
  });
  const [spareRows, setSpareRows] = useState([emptySpareRow()]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [expandedRow, setExpandedRow] = useState(null);

  const fetchServices = useCallback(async () => {
    setFetchLoading(true);
    try { const { data } = await getServices(); setServices(data); } catch {}
    setFetchLoading(false);
  }, []);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  // ── Calculations ──────────────────────────────────────────────
  const labourCost = parseFloat(form.labourCost) || 0;
  const spareCost = spareRows.reduce((sum, r) => {
    const p = parseFloat(r.price) || 0;
    const q = parseFloat(r.quantity) || 1;
    return sum + p * q;
  }, 0);
  const totalBill = labourCost + spareCost;
  const paidAmount = parseFloat(form.paidAmount) || 0;
  const pendingAmount = Math.max(0, totalBill - paidAmount);

  const getNextServiceDate = () => {
    const d = form.serviceDate ? new Date(form.serviceDate) : new Date();
    const next = new Date(d);
    next.setDate(next.getDate() + 90);
    return next.toLocaleDateString('en-IN');
  };

  // ── Spare rows handlers ───────────────────────────────────────
  const handleSpareChange = (idx, field, value) => {
    const updated = spareRows.map((r, i) => i === idx ? { ...r, [field]: value } : r);
    setSpareRows(updated);
  };
  const addSpareRow = () => setSpareRows([...spareRows, emptySpareRow()]);
  const removeSpareRow = (idx) => {
    if (spareRows.length === 1) { setSpareRows([emptySpareRow()]); return; }
    setSpareRows(spareRows.filter((_, i) => i !== idx));
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleCustomerSelect = (c) => setForm({ ...form, customerId: c._id, customerName: c.name });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.customerId) return setError('Please select a customer');
    if (!form.vehicleName) return setError('Vehicle name is required');

    const validSpares = spareRows.filter(r => r.spareName.trim() !== '');

    setLoading(true);
    try {
      await addService({
        ...form,
        labourCost,
        paidAmount,
        spareItems: validSpares.map(r => ({
          spareName: r.spareName.trim(),
          price: parseFloat(r.price) || 0,
          quantity: parseFloat(r.quantity) || 1
        }))
      });
      setSuccess('Service record added! Spare stock updated automatically.');
      setForm({ customerId: '', customerName: '', vehicleName: '', kmRun: '', serviceType: '', labourCost: '', paidAmount: '', serviceDate: '' });
      setSpareRows([emptySpareRow()]);
      setShowForm(false);
      fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add service');
    }
    setLoading(false);
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN') : '—';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Service</h1>
          <p className="text-slate-400 text-sm">Manage vehicle service records · spare stock auto-updates on save</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setSpareRows([emptySpareRow()]); }} className="btn-primary">
          {showForm ? '✕ Cancel' : '+ New Service'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-white mb-5">Add New Service Record</h2>
          {success && <div className="bg-emerald-900/30 border border-emerald-700 text-emerald-400 px-4 py-3 rounded-lg mb-4 text-sm">✓ {success}</div>}
          {error && <div className="bg-red-900/30 border border-red-700 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Customer Name <span className="text-red-400">*</span></label>
                <CustomerSearch onSelect={handleCustomerSelect} placeholder="Search customer..." />
                {form.customerName && <p className="text-emerald-400 text-xs mt-1">✓ {form.customerName}</p>}
              </div>
              <div>
                <label className="label">Vehicle Name <span className="text-red-400">*</span></label>
                <input name="vehicleName" value={form.vehicleName} onChange={handleChange}
                  placeholder="e.g. Tata Nexon EV" className="input-field" required />
              </div>
              <div>
                <label className="label">KM Run</label>
                <input name="kmRun" type="number" value={form.kmRun} onChange={handleChange}
                  placeholder="Current odometer reading" className="input-field" />
              </div>
              <div>
                <label className="label">Service Type <span className="text-slate-500 font-normal">(describe manually)</span></label>
                <input name="serviceType" value={form.serviceType} onChange={handleChange}
                  placeholder="e.g. Full service + battery check + tyre rotation"
                  className="input-field" />
              </div>
              <div>
                <label className="label">Labour Cost (₹)</label>
                <input name="labourCost" type="number" value={form.labourCost} onChange={handleChange}
                  placeholder="0" className="input-field" />
              </div>
              <div>
                <label className="label">Service Date</label>
                <input name="serviceDate" type="date" value={form.serviceDate} onChange={handleChange}
                  className="input-field" />
              </div>
            </div>

            {/* ── Spare Parts Section ───────────────────────── */}
            <div className="border border-slate-600 rounded-xl p-4 bg-slate-700/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                  ⚙️ Spare Parts Used
                  <span className="text-slate-400 font-normal text-xs">(stock auto-decremented on save)</span>
                </h3>
                <button type="button" onClick={addSpareRow}
                  className="text-emerald-400 hover:text-emerald-300 text-sm font-medium flex items-center gap-1 bg-emerald-900/30 border border-emerald-700 px-3 py-1.5 rounded-lg transition-all">
                  + Add Part
                </button>
              </div>

              {/* Header */}
              <div className="grid grid-cols-12 gap-2 mb-2 px-1">
                <div className="col-span-5 text-slate-400 text-xs font-medium">Spare Part Name</div>
                <div className="col-span-3 text-slate-400 text-xs font-medium">Unit Price (₹)</div>
                <div className="col-span-2 text-slate-400 text-xs font-medium">Qty</div>
                <div className="col-span-1 text-slate-400 text-xs font-medium text-right">Total</div>
                <div className="col-span-1"></div>
              </div>

              <div className="space-y-2">
                {spareRows.map((row, idx) => {
                  const rowTotal = (parseFloat(row.price) || 0) * (parseFloat(row.quantity) || 1);
                  return (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-800/60 rounded-lg px-2 py-2">
                      <div className="col-span-5">
                        <input
                          value={row.spareName}
                          onChange={(e) => handleSpareChange(idx, 'spareName', e.target.value)}
                          placeholder="e.g. Brake Pad Set"
                          className="input-field text-sm py-2"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          value={row.price}
                          onChange={(e) => handleSpareChange(idx, 'price', e.target.value)}
                          placeholder="0"
                          className="input-field text-sm py-2"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          min="1"
                          value={row.quantity}
                          onChange={(e) => handleSpareChange(idx, 'quantity', e.target.value)}
                          className="input-field text-sm py-2"
                        />
                      </div>
                      <div className="col-span-1 text-emerald-400 text-sm font-semibold text-right whitespace-nowrap">
                        {fmt(rowTotal)}
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <button type="button" onClick={() => removeSpareRow(idx)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-900/40 hover:bg-red-800/60 text-red-400 hover:text-red-300 transition-all text-sm">
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Bill Summary ──────────────────────────────── */}
            <div className="bg-slate-700/50 border border-slate-600 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <p className="text-slate-400 text-xs mb-1">Labour Cost</p>
                <p className="text-white font-semibold">{fmt(labourCost)}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs mb-1">Total Spare Cost</p>
                <p className="text-white font-semibold">{fmt(spareCost)}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs mb-1">Total Bill</p>
                <p className="text-emerald-400 font-bold text-lg">{fmt(totalBill)}</p>
              </div>
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Amount Paid (₹)</label>
                <input name="paidAmount" type="number" value={form.paidAmount} onChange={handleChange}
                  placeholder="0" className="input-field text-sm py-2" />
              </div>
              <div>
                <p className="text-slate-400 text-xs mb-1">Pending / Next Service</p>
                <p className="font-semibold text-sm" style={{ color: pendingAmount > 0 ? '#fbbf24' : '#34d399' }}>
                  {fmt(pendingAmount)}
                </p>
                <p className="text-blue-400 text-xs mt-0.5">Due: {getNextServiceDate()}</p>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving & Updating Stock...' : '💾 Save Service Record'}
            </button>
          </form>
        </div>
      )}

      {/* ── Services Table ──────────────────────────────────── */}
      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4">All Service Records ({services.length})</h2>
        {fetchLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : services.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-8">No service records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="table-header">
                  {['Customer', 'Vehicle', 'KM', 'Service Type', 'Labour', 'Spares', 'Total Bill', 'Paid', 'Pending', 'Status', 'Date', 'Next Due', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <React.Fragment key={s._id}>
                    <tr className="table-row cursor-pointer" onClick={() => setExpandedRow(expandedRow === s._id ? null : s._id)}>
                      <td className="px-4 py-3 text-white font-medium whitespace-nowrap">{s.customerName}</td>
                      <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{s.vehicleName}</td>
                      <td className="px-4 py-3 text-slate-400">{s.kmRun?.toLocaleString() || '—'}</td>
                      <td className="px-4 py-3 text-slate-300 max-w-[180px] truncate" title={s.serviceType}>{s.serviceType || '—'}</td>
                      <td className="px-4 py-3 text-slate-300">{fmt(s.labourCost)}</td>
                      <td className="px-4 py-3 text-slate-300">{fmt(s.spareCost)}</td>
                      <td className="px-4 py-3 text-emerald-400 font-semibold">{fmt(s.totalBill)}</td>
                      <td className="px-4 py-3 text-slate-300">{fmt(s.paidAmount)}</td>
                      <td className="px-4 py-3 text-amber-400">{fmt(s.pendingAmount)}</td>
                      <td className="px-4 py-3">
                        <span className={s.paymentStatus === 'Paid' ? 'badge-paid' : 'badge-pending'}>{s.paymentStatus}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{fmtDate(s.serviceDate)}</td>
                      <td className="px-4 py-3 text-blue-400 whitespace-nowrap">{fmtDate(s.nextServiceDate)}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        {s.spareItems?.length > 0 ? (
                          <span className="text-emerald-500 cursor-pointer">⚙ {s.spareItems.length} parts ▾</span>
                        ) : '—'}
                      </td>
                    </tr>
                    {/* Expanded spare items row */}
                    {expandedRow === s._id && s.spareItems?.length > 0 && (
                      <tr className="bg-slate-800/80">
                        <td colSpan={13} className="px-6 py-3">
                          <p className="text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">Spare Parts Breakdown</p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {s.spareItems.map((item, i) => (
                              <div key={i} className="bg-slate-700/60 rounded-lg px-3 py-2 flex justify-between items-center">
                                <div>
                                  <p className="text-white text-sm font-medium">{item.spareName}</p>
                                  <p className="text-slate-400 text-xs">Qty: {item.quantity} × {fmt(item.price)}</p>
                                </div>
                                <p className="text-emerald-400 font-semibold text-sm">{fmt(item.price * item.quantity)}</p>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
