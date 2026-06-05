'use client';
import { useState, useEffect, useCallback } from 'react';
import LeadModal from '@/lib/components/LeadModal';

type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost';

interface Lead {
  _id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  status: LeadStatus;
  createdAt: string;
}

interface LeadStats {
  total: number;
  statusCounts: Record<LeadStatus, number>;
}

interface Pagination {
  total: number;
  page: number;
  pages: number;
}

// Status ke hisaab se color badge
const STATUS_COLORS: Record<LeadStatus, string> = {
  New: 'bg-blue-50 text-blue-700',
  Contacted: 'bg-amber-50 text-amber-700',
  Qualified: 'bg-green-50 text-green-700',
  Converted: 'bg-teal-50 text-teal-700',
  Lost: 'bg-red-50 text-red-700',
};

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats>({
    total: 0,
    statusCounts: { New: 0, Contacted: 0, Qualified: 0, Converted: 0, Lost: 0 },
  });
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters & sorting
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState<keyof Lead>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);

  // Leads fetch karo
  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      // Search alag API se, normal listing alag se
      let url;
      if (search.trim()) {
        url = `/api/leads/search?q=${encodeURIComponent(search)}`;
      } else {
        const params = new URLSearchParams({
          page: String(page),
          limit: '10',
          sortBy,
          sortOrder,
          ...(statusFilter ? { status: statusFilter } : {}),
        });
        url = `/api/leads?${params}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (search.trim()) {
        // Search results mein pagination nahi hota
        setLeads(data);
        setPagination({ total: data.length, page: 1, pages: 1 });
      } else {
        setLeads(data.leads);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [search, page, sortBy, sortOrder, statusFilter]);

  // Stats fetch karo
  const fetchStats = async () => {
    const res = await fetch('/api/leads/stats');
    const data = await res.json();
    setStats(data);
  };

  // Pehli baar aur jab bhi filter change ho
  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  useEffect(() => { fetchStats(); }, []);

  // Search debounce — har keypress pe API nahi chalega, 400ms wait karega
  useEffect(() => {
    const timer = setTimeout(() => { fetchLeads(); }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    await fetch(`/api/leads/${id}`, { method: 'DELETE' });
    fetchLeads();
    fetchStats();
  };

  const handleSort = (field: keyof Lead) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const openAdd = () => { setEditLead(null); setShowModal(true); };
  const openEdit = (lead: Lead) => { setEditLead(lead); setShowModal(true); };

  const handleSave = () => { fetchLeads(); fetchStats(); };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Lead Management CRM</h1>
          <button
            onClick={openAdd}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700"
          >
            + Add Lead
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
          {[
            { label: 'Total', val: stats.total, color: 'text-blue-600' },
            { label: 'New', val: stats.statusCounts?.New || 0 },
            { label: 'Contacted', val: stats.statusCounts?.Contacted || 0 },
            { label: 'Qualified', val: stats.statusCounts?.Qualified || 0 },
            { label: 'Converted', val: stats.statusCounts?.Converted || 0, color: 'text-green-600' },
            { label: 'Lost', val: stats.statusCounts?.Lost || 0, color: 'text-red-500' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl p-4 border border-gray-100">
              <div className="text-xs text-gray-400 mb-1">{s.label}</div>
              <div className={`text-2xl font-semibold ${s.color || 'text-gray-800'}`}>{s.val}</div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            className="border rounded-xl px-4 py-2 text-sm flex-1 min-w-52"
            placeholder="Search by name, email, company..."
          />
          <select
            value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="border rounded-xl px-3 py-2 text-sm"
          >
            <option value="">All Status</option>
            {['New','Contacted','Qualified','Converted','Lost'].map(s =>
              <option key={s}>{s}</option>
            )}
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {([['name','Name'],['company','Company'],['phone','Phone'],['status','Status'],['createdAt','Created']] as Array<[keyof Lead, string]>).map(([key,label]) => (
                  <th key={key}
                    className="px-4 py-3 text-left text-xs text-gray-500 font-medium cursor-pointer hover:text-gray-800"
                    onClick={() => handleSort(key)}
                  >
                    {label} {sortBy === key ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                  </th>
                ))}
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">Loading...</td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">Koi lead nahi mila</td></tr>
              ) : leads.map(lead => (
                <tr key={lead._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{lead.name}</div>
                    <div className="text-xs text-gray-400">{lead.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{lead.company}</td>
                  <td className="px-4 py-3 text-gray-600">{lead.phone}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[lead.status]}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {new Date(lead.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(lead)}
                        className="text-blue-500 hover:text-blue-700 text-xs border border-blue-200 px-2 py-1 rounded-lg">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(lead._id)}
                        className="text-red-500 hover:text-red-700 text-xs border border-red-200 px-2 py-1 rounded-lg">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
            <span>{pagination.total} total leads</span>
            <div className="flex gap-2">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded-lg border text-sm ${page === p ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <LeadModal
          lead={editLead}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}