import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { Staff, TimeSlot, MainStatus, SubStatus } from '../types';
import { CheckCircle, AlertTriangle, Send, Loader2, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

export const StaffEntry: React.FC = () => {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot>(TimeSlot.PAGI);
  const [mainStatus, setMainStatus] = useState<MainStatus | null>(null);
  const [subStatus, setSubStatus] = useState<SubStatus>(SubStatus.PPS);
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
    
    // LOGIK PENENTUAN SESI OTOMATIK (BERDASARKAN JULAT KHAS)
    const hour = new Date().getHours();
    
    // Sesi 8:00 AM: 08:00 - 14:59
    if (hour >= 8 && hour < 15) {
        setSelectedSlot(TimeSlot.PAGI);
    } 
    // Sesi 3:00 PM: 15:00 - 21:59
    else if (hour >= 15 && hour < 22) {
        setSelectedSlot(TimeSlot.PETANG);
    } 
    // Sesi 10:00 PM: 22:00 - 07:59 (Malam / Awal Pagi)
    else {
        setSelectedSlot(TimeSlot.MALAM);
    }
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const data = await StorageService.fetchAll();
    setStaffList(data.staff);
    setIsLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId || !mainStatus) return;

    const staff = staffList.find(s => s.id === selectedStaffId);
    if (!staff) return;

    const finalSubStatus = mainStatus === MainStatus.SELAMAT ? SubStatus.NA : subStatus;

    setIsSubmitting(true);
    
    await StorageService.addLog({
      staffId: staff.id,
      staffName: staff.name,
      date: format(new Date(), 'yyyy-MM-dd'),
      timeSlot: selectedSlot,
      status: mainStatus,
      subStatus: finalSubStatus,
    });

    setIsSubmitting(false);
    setIsSubmitted(true);
    setTimeout(() => {
      // Reset form
      setIsSubmitted(false);
      setMainStatus(null);
      setSelectedStaffId('');
    }, 3000);
  };

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4 animate-in fade-in zoom-in duration-300">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600">
          <CheckCircle size={48} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Terima Kasih!</h2>
        <p className="text-slate-600">Status anda telah berjaya direkodkan.</p>
        <button 
          onClick={() => setIsSubmitted(false)}
          className="mt-4 text-brand-600 font-semibold hover:underline"
        >
          Hantar laporan lain
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative">
        <div className="flex justify-between items-center mb-2">
            <h1 className="text-xl font-bold text-slate-800">Lapor Status</h1>
            <button onClick={loadData} className="text-slate-400 p-2 hover:bg-slate-50 rounded-full" title="Muat semula senarai nama">
                <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            </button>
        </div>
        <p className="text-sm text-slate-500 mb-6">Sila kemaskini status anda untuk slot masa semasa.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Staff Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Nama Pegawai</label>
            {isLoading && staffList.length === 0 ? (
                 <div className="p-3 bg-slate-50 text-slate-400 text-sm rounded-xl flex items-center gap-2">
                    <Loader2 className="animate-spin" size={16} /> Sedang memuatkan senarai...
                 </div>
            ) : (
                <select 
                required
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                >
                <option value="">-- Pilih Nama Anda --</option>
                {staffList.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                ))}
                </select>
            )}
            
            {staffList.length === 0 && !isLoading && (
                <p className="text-xs text-red-500">Tiada nama dijumpai. Sila hubungi Admin untuk menambah nama.</p>
            )}
          </div>

          {/* Slot Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Waktu Melapor</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.values(TimeSlot).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`p-2 text-xs md:text-sm font-medium rounded-lg border transition-all ${
                    selectedSlot === slot 
                      ? 'bg-brand-600 text-white border-brand-600 shadow-md' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 text-right italic">
                {selectedSlot === TimeSlot.PAGI && '(08:00 - 14:59)'}
                {selectedSlot === TimeSlot.PETANG && '(15:00 - 21:59)'}
                {selectedSlot === TimeSlot.MALAM && '(22:00 - 07:59)'}
            </p>
          </div>

          {/* Status Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Status Keselamatan</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMainStatus(MainStatus.SELAMAT)}
                className={`p-4 flex flex-col items-center justify-center space-y-2 rounded-xl border-2 transition-all ${
                  mainStatus === MainStatus.SELAMAT
                    ? 'border-safe-500 bg-safe-50 text-safe-600'
                    : 'border-slate-100 bg-white text-slate-400 grayscale hover:grayscale-0'
                }`}
              >
                <CheckCircle size={32} />
                <span className="font-bold">Selamat</span>
              </button>

              <button
                type="button"
                onClick={() => setMainStatus(MainStatus.TERKESAN)}
                className={`p-4 flex flex-col items-center justify-center space-y-2 rounded-xl border-2 transition-all ${
                  mainStatus === MainStatus.TERKESAN
                    ? 'border-danger-500 bg-red-50 text-danger-600'
                    : 'border-slate-100 bg-white text-slate-400 grayscale hover:grayscale-0'
                }`}
              >
                <AlertTriangle size={32} />
                <span className="font-bold text-center leading-tight">Terkesan Banjir</span>
              </button>
            </div>
          </div>

          {/* Conditional Sub Status */}
          {mainStatus === MainStatus.TERKESAN && (
            <div className="space-y-2 animate-in slide-in-from-top-4 duration-300">
              <label className="block text-sm font-medium text-slate-700">Lokasi / Keadaan Semasa</label>
              <div className="space-y-2">
                {Object.values(SubStatus).filter(s => s !== SubStatus.NA).map((status) => (
                  <label 
                    key={status}
                    className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      subStatus === status 
                        ? 'bg-red-50 border-danger-500' 
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <input 
                      type="radio" 
                      name="substatus" 
                      value={status}
                      checked={subStatus === status}
                      onChange={() => setSubStatus(status)}
                      className="w-4 h-4 text-danger-600 focus:ring-danger-500"
                    />
                    <span className="text-sm text-slate-700">{status}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedStaffId || !mainStatus || isSubmitting}
            className="w-full py-4 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-brand-200 flex items-center justify-center space-x-2 transition-all active:scale-[0.98]"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={18} />}
            <span>{isSubmitting ? 'Sedang Menghantar...' : 'Hantar Laporan'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};