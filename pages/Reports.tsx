import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { TimeSlot, StatusLog, MainStatus, Staff } from '../types';
import { Printer, Filter, Loader2, CheckCircle, AlertTriangle, Search, Clock, List, Info } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

export const Reports: React.FC = () => {
  const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [filterSlot, setFilterSlot] = useState<TimeSlot | 'ALL'>('ALL');
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await StorageService.fetchAll();
    setLogs(data.logs);
    setLoading(false);
    setShowAll(false);
  };

  // --- LOGIK TAPISAN ---
  const filteredLogs = showAll ? logs : logs.filter(l => {
    const dateMatch = l.date === filterDate;
    const slotMatch = filterSlot === 'ALL' || l.timeSlot === filterSlot;
    return dateMatch && slotMatch;
  });

  // Unique dates for suggestion
  const availableDates = Array.from(new Set(logs.map(l => l.date))).sort().reverse();

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.text('PANTAU BANJIR JNNT', 105, 15, { align: 'center' });
    doc.setFontSize(10);
    const title = showAll ? "Semua Rekod (Tanpa Tapisan)" : `Tarikh: ${filterDate} | Sesi: ${filterSlot === 'ALL' ? 'Semua Sesi' : filterSlot}`;
    doc.text(title, 14, 25);
    
    // Sediakan Data Table
    const body = filteredLogs.map(l => [
        l.staffName, 
        l.date, // Add date column for PDF context
        l.timeSlot, 
        l.status, 
        (l.subStatus === 'N/A' || !l.subStatus) ? '-' : l.subStatus
    ]);
    
    autoTable(doc, {
        startY: 30,
        head: [['Nama Pegawai', 'Tarikh', 'Sesi', 'Status', 'Perincian']],
        body: body,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [29, 78, 216] }
    });
    doc.save(`Laporan_Banjir.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-slate-800">Senarai Laporan</h1>
        {loading && <Loader2 className="animate-spin text-brand-600" />}
      </div>

      {/* Filter Section */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 grid grid-cols-2 gap-3">
          <div className={`${showAll ? 'opacity-50 pointer-events-none' : ''}`}>
            <label className="text-[10px] uppercase font-bold text-slate-500">Tarikh</label>
            <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="w-full font-bold bg-slate-50 p-2 rounded border"/>
          </div>
          <div className={`${showAll ? 'opacity-50 pointer-events-none' : ''}`}>
             <label className="text-[10px] uppercase font-bold text-slate-500">Sesi</label>
             <select value={filterSlot} onChange={e => setFilterSlot(e.target.value as any)} className="w-full bg-slate-50 p-2 rounded border">
                 <option value="ALL">Semua Sesi</option>
                 {Object.values(TimeSlot).map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
          
          <div className="col-span-2 flex gap-2">
            <button onClick={loadData} className="flex-1 bg-brand-50 text-brand-700 py-2 rounded text-sm font-bold flex justify-center items-center gap-2 border border-brand-100 hover:bg-brand-100 transition-colors">
                <Search size={14}/> Cari / Refresh
            </button>
            <button 
                onClick={() => setShowAll(!showAll)} 
                className={`flex-1 py-2 rounded text-sm font-bold flex justify-center items-center gap-2 border transition-colors ${showAll ? 'bg-slate-700 text-white border-slate-700' : 'bg-white text-slate-600 border-slate-200'}`}
            >
                <List size={14}/> {showAll ? 'Tapis Semula' : 'Lihat Semua'}
            </button>
          </div>

          <button onClick={generatePDF} disabled={filteredLogs.length === 0} className="col-span-2 bg-brand-700 hover:bg-brand-800 disabled:bg-slate-300 text-white py-3 rounded-lg text-sm font-bold flex justify-center items-center gap-2 shadow-md transition-all active:scale-95">
            <Printer size={16}/> Cetak PDF ({filteredLogs.length})
          </button>
      </div>

      {/* Results List */}
      <div className="space-y-3">
         <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
            {showAll ? 'Semua Rekod (Tanpa Tapisan)' : `Hasil Carian (${filteredLogs.length})`}
         </h3>

         {filteredLogs.length === 0 ? (
             <div className="p-8 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
                 <p className="text-slate-400 text-sm">Tiada laporan dijumpai untuk kriteria ini.</p>
                 
                 {/* DIAGNOSTIC: Show available dates */}
                 {availableDates.length > 0 && !showAll && (
                     <div className="bg-yellow-50 p-2 rounded border border-yellow-100 mt-2">
                        <p className="text-[10px] text-yellow-800 font-bold mb-1 flex items-center justify-center gap-1">
                            <Info size={10}/> Tarikh yang mempunyai data:
                        </p>
                        <div className="flex flex-wrap justify-center gap-1">
                            {availableDates.slice(0,3).map(d => (
                                <button key={d} onClick={() => setFilterDate(d)} className="text-[10px] bg-white border border-yellow-300 px-2 py-1 rounded text-yellow-700 hover:bg-yellow-100">
                                    {d}
                                </button>
                            ))}
                        </div>
                     </div>
                 )}

                 {!showAll && (
                     <button onClick={() => setShowAll(true)} className="text-brand-600 text-xs font-bold underline mt-2">
                        Klik di sini untuk lihat semua data
                     </button>
                 )}
             </div>
         ) : (
             filteredLogs.map((log, i) => (
                 <div key={i} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-2 relative overflow-hidden">
                     <div className={`absolute left-0 top-0 bottom-0 w-1 ${log.status === MainStatus.SELAMAT ? 'bg-green-500' : 'bg-red-500'}`}></div>
                     
                     <div className="flex justify-between items-start pl-2">
                         <div>
                             <div className="font-bold text-slate-800 text-sm md:text-base">{log.staffName}</div>
                             <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                                <span className="bg-slate-100 px-1 rounded">{log.date}</span>
                                <span className="flex items-center gap-1"><Clock size={10}/> {log.timeSlot}</span>
                             </div>
                         </div>
                         <div className={`px-2 py-1 rounded text-xs font-bold border ${
                             log.status === MainStatus.SELAMAT 
                                ? 'bg-green-50 text-green-700 border-green-100' 
                                : 'bg-red-50 text-red-700 border-red-100'
                         }`}>
                             {log.status === MainStatus.SELAMAT ? 'SELAMAT' : 'BANJIR'}
                         </div>
                     </div>

                     <div className="pl-2 pt-2 border-t border-slate-50 mt-1">
                        <div className="flex items-start gap-2">
                            {log.status === MainStatus.SELAMAT ? 
                                <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0"/> : 
                                <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0"/>
                            }
                            <span className="text-xs text-slate-600">
                                {log.status === MainStatus.SELAMAT 
                                    ? 'Berada dalam keadaan selamat.' 
                                    : log.subStatus || 'Tiada perincian.'}
                            </span>
                        </div>
                     </div>
                 </div>
             ))
         )}
      </div>
    </div>
  );
};