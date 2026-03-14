import React, { useState, useEffect } from 'react';
import { addSpare, getSpares, updateSpare, deleteSpare } from '../api';

const emptyForm = { spareName: '', price: '', quantity: '' };

export default function SpareStock() {
  const [form, setForm] = useState(emptyForm);
  const [spares, setSpares] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');

  const fetchSpares = async () => {
    setFetchLoading(true);
    try { const { data } = await getSpares(); setSpares(data); } catch {}
    setFetchLoading(false);
  };

  useEffect(() => { fetchSpares(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.spareName || !form.price) return setError('Spare name and price are required');
    setLoading(true);
    try {
      if (editId) {
        await updateSpare(editId, form);
        setSuccess('Spare part updated!');
      } else {
        await addSpare(form);
        setSuccess('Spare part added to stock!');
      }
      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
      fetchSpares();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
    setLoading(false);
  };

  const handleEdit = (s) => {
    setForm({ spareName: s.spareName, price: s.price, quantity: s.quantity });
    setEditId(s._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this spare part?')) return;
    try { await deleteSpare(id); fetchSpares(); } catch { alert('Delete failed'); }
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const filtered = spares.filter(s => s.spareName.toLowerCase().includes(search.toLowerCase()));
  const totalValue = spares.reduce((a, s) => a + (s.price * s.quantity), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Spare Parts Stock</h1>
          <p className="text-slate-400 text-sm">Manage spare parts inventory</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm(emptyForm); }} className="btn-primary">
          {showForm ? '✕ Cancel' : '+ Add Spare Part'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card">
          <p className="text-slate-400 text-sm">Total Parts</p>
          <p className="text-2xl font-bold text-white mt-1">{spares.length}</p>
        </div>
        <div className="card">
          <p className="text-slate-400 text-sm">Total Qty in Stock</p>
          <p className="text-2xl font-bold text-white mt-1">{spares.reduce((a, s) => a + (s.quantity || 0), 0)}</p>
        </div>
        <div className="card">
          <p className="text-slate-400 text-sm">Total Stock Value</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{fmt(totalValue)}</p>
        </div>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-white mb-5">{editId ? 'Edit Spare Part' : 'Add New Spare Part'}</h2>
          {success && <div className="bg-emerald-900/30 border border-emerald-700 text-emerald-400 px-4 py-3 rounded-lg mb-4 text-sm">✓ {success}</div>}
          {error && <div className="bg-red-900/30 border border-red-700 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Spare Part Name <span className="text-red-400">*</span></label>
                <input name="spareName" value={form.spareName} onChange={handleChange}
                  placeholder="e.g. Brake Pad Set" className="input-field" required />
              </div>
              <div>
                <label className="label">Price (₹) <span className="text-red-400">*</span></label>
                <input name="price" type="number" value={form.price} onChange={handleChange}
                  placeholder="0" className="input-field" required />
              </div>
              <div>
                <label className="label">Quantity Available</label>
                <input name="quantity" type="number" value={form.quantity} onChange={handleChange}
                  placeholder="0" className="input-field" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Saving...' : editId ? 'Update Part' : 'Add Part'}
              </button>
              {editId && (
                <button type="button" onClick={() => { setEditId(null); setForm(emptyForm); setShowForm(false); }}
                  className="btn-secondary">Cancel</button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Spare Parts Inventory ({filtered.length})</h2>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search parts..."
            className="input-field w-48 text-sm"
          />
        </div>
        {fetchLoading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-8">No spare parts in stock.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="table-header">
                  {['Spare Part Name', 'Unit Price', 'Qty Available', 'Total Value', 'Stock Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s._id} className="table-row">
                    <td className="px-4 py-3 text-white font-medium">{s.spareName}</td>
                    <td className="px-4 py-3 text-emerald-400 font-semibold">{fmt(s.price)}</td>
                    <td className="px-4 py-3 text-white font-bold">{s.quantity}</td>
                    <td className="px-4 py-3 text-slate-300">{fmt(s.price * s.quantity)}</td>
                    <td className="px-4 py-3">
                      <span className={s.quantity > 10 ? 'badge-paid' : s.quantity > 0 ? 'badge-pending' : 'text-xs text-red-400 bg-red-900/30 border border-red-800 px-2.5 py-0.5 rounded-full'}>
                        {s.quantity > 10 ? 'In Stock' : s.quantity > 0 ? 'Low Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(s)} className="btn-secondary text-xs py-1 px-3">Edit</button>
                        <button onClick={() => handleDelete(s._id)} className="btn-danger text-xs py-1 px-3">Delete</button>
                      </div>
                    </td>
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
