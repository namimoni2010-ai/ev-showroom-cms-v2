import React, { useState, useEffect } from 'react';
import { addSale, getSales } from '../api';
import CustomerSearch from '../components/CustomerSearch';

export default function Sales() {
  const [form, setForm] = useState({
    customerId: '', customerName: '', vehicleName: '', vehicleType: '',
    range: '', price: '', discount: '', paidAmount: '', salesDate: ''
  });
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const fetchSales = async () => {
    setFetchLoading(true);
    try { const { data } = await getSales(); setSales(data); } catch {}
    setFetchLoading(false);
  };

  useEffect(() => { fetchSales(); }, []);

  const price = parseFloat(form.price) || 0;
  const discount = parseFloat(form.discount) || 0;
  const finalPrice = price - discount;
  const paidAmount = parseFloat(form.paidAmount) || 0;
  const pendingAmount = Math.max(0, finalPrice - paidAmount);
  const paymentStatus = pendingAmount <= 0 ? 'Paid' : 'Pending';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCustomerSelect = (c) => setForm({ ...form, customerId: c._id, customerName: c.name });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.customerId) return setError('Please select a customer');
    if (!form.vehicleName || !form.price) return setError('Vehicle name and price are required');
    setLoading(true);
    try {
      await addSale({ ...form, price, discount, paidAmount, salesDate: form.salesDate || new Date() });
      setSuccess('Sale added! Vehicle stock updated automatically.');
      setForm({ customerId: '', customerName: '', vehicleName: '', vehicleType: '', range: '', price: '', discount: '', paidAmount: '', salesDate: '' });
      setShowForm(false);
      fetchSales();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add sale');
    }
    setLoading(false);
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN') : '—';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Sales</h1>
          <p className="text-slate-400 text-sm">Manage vehicle sales · vehicle stock auto-decrements on save</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? '✕ Cancel' : '+ New Sale'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-white mb-5">Add New Sale</h2>
          {success && <div className="bg-emerald-900/30 border border-emerald-700 text-emerald-400 px-4 py-3 rounded-lg mb-4 text-sm">✓ {success}</div>}
          {error && <div className="bg-red-900/30 border border-red-700 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Customer Name <span className="text-red-400">*</span></label>
                <CustomerSearch onSelect={handleCustomerSelect} placeholder="Search customer by name or phone..." />
                {form.customerName && <p className="text-emerald-400 text-xs mt-1">✓ Selected: {form.customerName}</p>}
              </div>
              <div>
                <label className="label">Vehicle Name <span className="text-red-400">*</span></label>
                <input name="vehicleName" value={form.vehicleName} onChange={handleChange}
                  placeholder="e.g. Tata Nexon EV" className="input-field" required />
              </div>
              <div>
                <label className="label">Vehicle Type</label>
                <select name="vehicleType" value={form.vehicleType} onChange={handleChange} className="input-field">
                  <option value="">Select type</option>
                  <option>Sedan</option><option>SUV</option><option>Hatchback</option>
                  <option>MUV</option><option>2-Wheeler</option><option>3-Wheeler</option>
                </select>
              </div>
              <div>
                <label className="label">Vehicle Range (km)</label>
                <input name="range" value={form.range} onChange={handleChange}
                  placeholder="e.g. 400 km" className="input-field" />
              </div>
              <div>
                <label className="label">Vehicle Price (₹) <span className="text-red-400">*</span></label>
                <input name="price" type="number" value={form.price} onChange={handleChange}
                  placeholder="0" className="input-field" required />
              </div>
              <div>
                <label className="label">Discount (₹)</label>
                <input name="discount" type="number" value={form.discount} onChange={handleChange}
                  placeholder="0" className="input-field" />
              </div>
              <div>
                <label className="label">Amount Paid (₹)</label>
                <input name="paidAmount" type="number" value={form.paidAmount} onChange={handleChange}
                  placeholder="0" className="input-field" />
              </div>
              <div>
                <label className="label">Sales Date</label>
                <input name="salesDate" type="date" value={form.salesDate} onChange={handleChange}
                  className="input-field" />
              </div>
            </div>

            {/* Calculation Summary */}
            {price > 0 && (
              <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div><p className="text-slate-400 text-xs">Vehicle Price</p><p className="text-white font-semibold">{fmt(price)}</p></div>
                <div><p className="text-slate-400 text-xs">Discount</p><p className="text-red-400 font-semibold">- {fmt(discount)}</p></div>
                <div><p className="text-slate-400 text-xs">Final Price</p><p className="text-emerald-400 font-semibold">{fmt(finalPrice)}</p></div>
                <div>
                  <p className="text-slate-400 text-xs">Pending</p>
                  <p className="font-semibold" style={{ color: pendingAmount > 0 ? '#fbbf24' : '#34d399' }}>
                    {fmt(pendingAmount)}
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Saving...' : 'Save Sale'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sales Table */}
      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4">All Sales ({sales.length})</h2>
        {fetchLoading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : sales.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-8">No sales records yet. Add your first sale above!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="table-header">
                  {['Customer', 'Vehicle', 'Type', 'Price', 'Discount', 'Final Price', 'Paid', 'Pending', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s._id} className="table-row">
                    <td className="px-4 py-3 text-white font-medium">{s.customerName}</td>
                    <td className="px-4 py-3 text-slate-300">{s.vehicleName}</td>
                    <td className="px-4 py-3 text-slate-400">{s.vehicleType || '—'}</td>
                    <td className="px-4 py-3 text-slate-300">{fmt(s.price)}</td>
                    <td className="px-4 py-3 text-red-400">- {fmt(s.discount)}</td>
                    <td className="px-4 py-3 text-emerald-400 font-semibold">{fmt(s.finalPrice)}</td>
                    <td className="px-4 py-3 text-slate-300">{fmt(s.paidAmount)}</td>
                    <td className="px-4 py-3 text-amber-400">{fmt(s.pendingAmount)}</td>
                    <td className="px-4 py-3">
                      <span className={s.paymentStatus === 'Paid' ? 'badge-paid' : 'badge-pending'}>
                        {s.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{fmtDate(s.salesDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
