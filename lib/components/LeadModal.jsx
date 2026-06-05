// Ye component ek modal (popup) hai jo Add aur Edit dono ke liye use hoga
// Props: lead (agar edit hai toh), onClose (close karne ke liye), onSave (save ke baad refresh)

'use client';
import { useState } from 'react';

const STATUSES = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];

export default function LeadModal({ lead, onClose, onSave }) {
  // State mein form ki values store karo
  // lead prop agar hai toh edit mode, warna add mode
  const [form, setForm] = useState({
    name: lead?.name || '',
    email: lead?.email || '',
    phone: lead?.phone || '',
    company: lead?.company || '',
    status: lead?.status || 'New',
    notes: lead?.notes || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Input change handle karo — generic function
  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    // Basic validation
    if (!form.name || !form.email || !form.phone || !form.company) {
      setError('Sab required fields bharo!');
      return;
    }
    setLoading(true);
    setError('');

    try {
      // Agar lead prop hai toh PUT (update), warna POST (create)
      const url = lead ? `/api/leads/${lead._id}` : '/api/leads';
      const method = lead ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Kuch toh gadbad hui!');
        return;
      }

      onSave(); // Parent ko batao refresh karo
      onClose(); // Modal band karo

    } catch (err) {
      setError('Network error!');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Overlay — modal ke peeche ka dark background
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">

        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-semibold">
            {lead ? 'Edit Lead' : 'Add New Lead'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 rounded-lg px-4 py-2 text-sm mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {/* Name */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">Name *</label>
            <input
              name="name" value={form.name} onChange={handleChange}
              className="border rounded-lg px-3 py-2 text-sm"
              placeholder="Rahul Sharma"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">Email *</label>
            <input
              name="email" type="email" value={form.email} onChange={handleChange}
              className="border rounded-lg px-3 py-2 text-sm"
              placeholder="rahul@example.com"
            />
          </div>

          {/* Phone */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">Phone *</label>
            <input
              name="phone" value={form.phone} onChange={handleChange}
              className="border rounded-lg px-3 py-2 text-sm"
              placeholder="9876543210"
            />
          </div>

          {/* Company */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">Company *</label>
            <input
              name="company" value={form.company} onChange={handleChange}
              className="border rounded-lg px-3 py-2 text-sm"
              placeholder="TechCorp India"
            />
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">Status</label>
            <select
              name="status" value={form.status} onChange={handleChange}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          {/* Notes — full width */}
          <div className="flex flex-col gap-1 col-span-2">
            <label className="text-xs text-gray-500 font-medium">Notes</label>
            <textarea
              name="notes" value={form.notes} onChange={handleChange}
              className="border rounded-lg px-3 py-2 text-sm resize-none"
              rows={3} placeholder="Koi additional notes..."
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end mt-5">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit} disabled={loading}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : lead ? 'Update Lead' : 'Add Lead'}
          </button>
        </div>
      </div>
    </div>
  );
}