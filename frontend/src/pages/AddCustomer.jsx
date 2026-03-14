import React, { useState } from 'react';
import { addCustomer } from '../api';

export default function AddCustomer() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.name || !form.phone) return setError('Name and Phone are required');
    setLoading(true);
    try {
      await addCustomer(form);
      setSuccess(`Customer "${form.name}" added successfully!`);
      setForm({ name: '', email: '', phone: '', address: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add customer');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl">
      <h1 className="page-title">Add Customer</h1>
      <p className="page-subtitle">Register a new customer to the system</p>

      <div className="card">
        {success && (
          <div className="bg-emerald-900/30 border border-emerald-700 text-emerald-400 px-4 py-3 rounded-lg mb-4 text-sm flex items-center gap-2">
            <span>✓</span> {success}
          </div>
        )}
        {error && (
          <div className="bg-red-900/30 border border-red-700 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name <span className="text-red-400">*</span></label>
              <input name="name" value={form.name} onChange={handleChange}
                placeholder="Customer full name" className="input-field" required />
            </div>
            <div>
              <label className="label">Phone Number <span className="text-red-400">*</span></label>
              <input name="phone" value={form.phone} onChange={handleChange}
                placeholder="+91 98765 43210" className="input-field" required />
            </div>
          </div>

          <div>
            <label className="label">Email Address</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="customer@example.com" className="input-field" />
          </div>

          <div>
            <label className="label">Address</label>
            <textarea name="address" value={form.address} onChange={handleChange}
              placeholder="Full address..." rows={3}
              className="input-field resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Adding...' : '+ Add Customer'}
            </button>
            <button type="button" onClick={() => setForm({ name: '', email: '', phone: '', address: '' })}
              className="btn-secondary">
              Clear
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
