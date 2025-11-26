import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { Staff, StatusLog, TimeSlot, MainStatus } from '../types';
import { Plus, Trash2, User, Link, Loader2, Save, CheckCircle, Database, AlertCircle, RefreshCw, Calendar, Search } from 'lucide-react';
import { format } from 'date-fns';

export const AdminDashboard: React.FC = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [newName, setNewName] = useState('');
  const [activeTab, setActiveTab] = useState<'summary' | 'staff' | 'raw' | 'settings'>('summary');
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [apiUrl, setApiUrl] = useState('');
  const [connectionMsg, setConnectionMsg] = useState('');

  useEffect(() => {
    refreshData();
    setApiUrl(StorageService.getApiUrl());
  }, []);

  const refreshData = async () => {
    setLoading(true);
    const data = await StorageService.fetchAll();
    setStaff(data.staff);
    setLogs(data.logs);
    setLoading(false);
  };

  const handleTestConnection = async () => {
      setConnectionMsg("Sedang menghubungi Google Sheet...");
      const result = await StorageService.checkConnection(apiUrl);
      setConnectionMsg(result.message);
      if (result.success) {
          refreshData(); // Refresh data if success
      }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setLoading(true);
    await StorageService.addStaff(newName);
    setNewName('');
    await refreshData();
  };

  const handleDeleteStaff = async (id: string) => {
    if (confirm('Padam nama ini?')) {
      await StorageService.deleteStaff(id);
      await refreshData();
    }
  };

  // Stats Logic
  const currentLogs = logs.filter(l => l.date === selectedDate);
  const getStats = (slot: TimeSlot) => {
    const slotLogs = currentLogs.filter(l => l.timeSlot === slot);
    const affected = slotLogs.filter(l => l.status === MainStatus.TERKESAN).length;
    const safe = slotLogs.filter(l => l.status === MainStatus.SELAMAT).length;
    const missing = staff.length - (affected + safe);
    return { affected, safe, missing };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-slate-800">Admin Panel</h1>
        {loading && <Loader2 className="animate-spin text-brand-600" />}
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-200 p-1 rounded-xl overflow-x-auto gap-1">
        {['summary', 'staff', 'raw', 'settings'].map((tab) => (
           <button 
             key={tab}
             onClick={() => setActiveTab(tab as any)}
             className={`flex-1 min-w-[70px] py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
               activeTab === tab ? 'bg-white shadow text-brand-700' : 'text-slate-500'
             }`}
           >
             {tab === 'summary' ? 'Ringkasan' : tab === 'staff' ? 'Pegawai' : tab === 'raw' ? 'Semakan' : 'Setting'}
           </button>
        ))}
      </div>

      {/* STATUS BAR CONNECTION */}
      <div className="bg-slate-800 text-white p-3 rounded-lg text-xs flex justify-between items-center">
         <span>Status: {loading ? 'Mengemaskini...' : `Data: ${staff.length} Pegawai, ${logs.length} Rekod`}</span>
         <button onClick={refreshData} className="bg-slate-700 px-2 py-1 rounded hover:bg-slate-600"><RefreshCw size={14}/></button>
      </div>

      {activeTab === 'summary' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <Calendar size={18} className="text-brand-600"/>
                <input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="font-bold text-slate-700 bg-transparent outline-none"
                />
             </div>
          </div>
          
          {Object.values(TimeSlot).map((slot) => {
            const stats = getStats(slot);
            return (
              <div key={slot} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-slate-700">{slot}</h3>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-green-50 rounded border border-green-100 text-green-700">
                    <div className="text-xl font-bold">{stats.safe}</div>
                    <div className="text-[10px] uppercase">Selamat</div>
                  </div>
                  <div className="p-2 bg-red-50 rounded border border-red-100 text-red-700">
                    <div className="text-xl font-bold">{stats.affected}</div>
                    <div className="text-[10px] uppercase">Banjir</div>
                  </div>
                  <div className="p-2 bg-slate-50 rounded border border-slate-100 text-slate-500">
                    <div className="text-xl font-bold">{stats.missing}</div>
                    <div className="text-[10px] uppercase">Tiada</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'staff' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 animate-in fade-in">
            <form onSubmit={handleAddStaff} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Tambah Pegawai Baru"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-lg text-sm"
              />
              <button type="submit" disabled={loading} className="bg-brand-600 text-white p-2 rounded-lg">
                <Plus size={20} />
              </button>
            </form>
            <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
              {staff.map((s) => (
                <div key={s.id} className="py-3 flex justify-between items-center">
                   <span className="font-medium text-slate-700">{s.name}</span>
                   <button onClick={() => handleDeleteStaff(s.id)} className="text-red-400"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
        </div>
      )}

      {activeTab === 'raw' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in">
            <div className="p-3 bg-slate-50 border-b text-xs font-bold text-slate-500">Semua Data (Raw) dari Google Sheet</div>
            <div className="max-h-[500px] overflow-y-auto">
                <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-600">
                        <tr><th className="p-2">Tarikh</th><th className="p-2">Nama</th><th className="p-2">Status</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {logs.map((log, i) => (
                            <tr key={i}>
                                <td className="p-2 text-slate-500">{log.date}<br/>{log.timeSlot}</td>
                                <td className="p-2 font-medium">{log.staffName}</td>
                                <td className="p-2">
                                    <span className={`px-1 rounded ${log.status === MainStatus.SELAMAT ? 'bg-green-100' : 'bg-red-100'}`}>
                                        {log.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 animate-in fade-in space-y-4">
            <h3 className="font-bold text-slate-800">Sambungan Google Sheet</h3>
            <input 
                type="text" 
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="w-full p-2 border rounded text-xs bg-slate-50"
            />
            <button 
                onClick={() => { StorageService.setApiUrl(apiUrl); handleTestConnection(); }}
                className="w-full py-2 bg-brand-700 text-white rounded-lg text-sm font-bold"
            >
                Simpan & Uji Sambungan
            </button>
            
            {connectionMsg && (
                <div className={`p-3 rounded text-xs ${connectionMsg.includes('Berjaya') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {connectionMsg}
                </div>
            )}

            <div className="pt-4 border-t">
                <button onClick={StorageService.resetAll} className="text-red-500 text-xs underline">Reset Aplikasi</button>
            </div>
        </div>
      )}
    </div>
  );
};