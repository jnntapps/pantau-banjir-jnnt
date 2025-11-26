import { Staff, StatusLog, TimeSlot, MainStatus, SubStatus } from '../types';
import { format, toZonedTime } from 'date-fns';

const STAFF_KEY = 'spb_staff';
const LOGS_KEY = 'spb_logs';
const API_URL_KEY = 'spb_api_url';

const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbxhsUPeVCc_LTQ5Kp8DX88nuAJsHDTVjW9aADYRePK6nvYyFPVF1EQUQrP57wvjvAjxlg/exec';

// --- ENJIN PENUKAR TARIKH (Zon Masa Malaysia Diperbetulkan) ---
export const normalizeDate = (dateInput: any): string => {
  if (!dateInput) return format(new Date(), 'yyyy-MM-dd');
  
  const str = String(dateInput).trim();
  
  // 1. Jika format DD/MM/YYYY (26/11/2025) - Format Manual/Excel
  const ddmmyyyy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (ddmmyyyy) {
    const day = ddmmyyyy[1].padStart(2, '0');
    const month = ddmmyyyy[2].padStart(2, '0');
    const year = ddmmyyyy[3];
    return `${year}-${month}-${day}`;
  }

  // 2. Jika format ISO dengan Timezone (Masalah 'lari' sehari)
  // Contoh: 2025-11-25T16:00:00.000Z (Sebenarnya 26hb Malaysia)
  if (str.includes('T') && str.includes('Z')) {
      const date = new Date(str);
      // Tambah 8 jam untuk offset Malaysia secara manual jika perlu,
      // atau gunakan toLocaleDateString dengan timezone KL
      return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }); 
      // 'en-CA' pulangkan format YYYY-MM-DD
  }

  // 3. Jika format YYYY-MM-DD biasa
  const yyyymmdd = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (yyyymmdd) {
     return `${yyyymmdd[1]}-${yyyymmdd[2].padStart(2, '0')}-${yyyymmdd[3].padStart(2, '0')}`;
  }

  // Fallback
  return str.split('T')[0]; 
};

// --- ENJIN PENUKAR MASA (KETAT & TEPAT) ---
export const normalizeTimeSlot = (inputStr: any): TimeSlot => {
  const str = String(inputStr || '').trim().toUpperCase();

  // 1. KEUTAMAAN TERTINGGI: APA YANG USER TULIS/PILIH
  // Jika string mengandungi "3:00 PM" atau "15:00", ia automatik PETANG.
  if (str.includes('3:00 PM') || str.includes('3.00 PM')) return TimeSlot.PETANG;
  if (str.includes('8:00 AM') || str.includes('8.00 AM')) return TimeSlot.PAGI;
  if (str.includes('10:00 PM') || str.includes('10.00 PM')) return TimeSlot.MALAM;

  // 2. Jika ia adalah TIMESTAMP (ISO Date)
  let hour = 8;
  
  if (str.includes('T') && str.includes('Z')) {
      // Tukar UTC ke Malaysia (+8 Jam)
      const date = new Date(str);
      hour = date.getUTCHours() + 8;
      if (hour >= 24) hour -= 24; 
  } else {
      // Cubaan baca jam dari format HH:MM
      const timeMatch = str.match(/(\d{1,2})[:.](\d{2})/);
      if (timeMatch) {
          hour = parseInt(timeMatch[1]);
          if (str.includes('PM') && hour < 12) hour += 12;
          if (str.includes('AM') && hour === 12) hour = 0;
      } else if (!isNaN(parseInt(str))) {
          hour = parseInt(str); // Jika cuma nombor "15"
      }
  }

  // 3. LOGIK JULAT MASA TUAN (Strict Ranges)
  // Sesi 8:00 AM (Pagi): 08:00 - 14:59
  if (hour >= 8 && hour < 15) return TimeSlot.PAGI;

  // Sesi 3:00 PM (Petang): 15:00 - 21:59
  if (hour >= 15 && hour < 22) return TimeSlot.PETANG;

  // Sesi 10:00 PM (Malam): 22:00 - 07:59
  return TimeSlot.MALAM;
};

// --- ENJIN PENUKAR STATUS ---
export const normalizeStatus = (input: any): MainStatus => {
    const s = String(input || '').toLowerCase();
    if (s.includes('selamat')) return MainStatus.SELAMAT;
    if (s.includes('banjir') || s.includes('terkesan')) return MainStatus.TERKESAN;
    return MainStatus.SELAMAT; // Default
};

const initLocalData = () => {
  if (!localStorage.getItem(STAFF_KEY)) {
    const dummyStaff: Staff[] = [{ id: '1', name: 'Admin (Contoh)', department: 'Admin' }];
    localStorage.setItem(STAFF_KEY, JSON.stringify(dummyStaff));
  }
};
initLocalData();

export const StorageService = {
  getApiUrl(): string {
    return localStorage.getItem(API_URL_KEY) || DEFAULT_API_URL;
  },

  setApiUrl(url: string) {
    if (url) localStorage.setItem(API_URL_KEY, url);
    else localStorage.removeItem(API_URL_KEY);
  },

  async checkConnection(url: string): Promise<{success: boolean, message: string, stats?: any}> {
    try {
        const response = await fetch(url, {
            method: 'POST',
            body: JSON.stringify({ action: 'GET_ALL' })
        });
        
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") === -1) {
             return { success: false, message: "URL salah. Pastikan deploy sebagai 'Web App' dan akses 'Anyone'." };
        }

        const data = await response.json();
        if (data.error) return { success: false, message: "Ralat Script: " + data.error };
        
        return { 
            success: true, 
            message: `Sambungan Berjaya! Data: ${data.staff?.length || 0} Staff, ${data.logs?.length || 0} Laporan.`,
            stats: { staff: data.staff?.length, logs: data.logs?.length }
        };
    } catch (e) {
        return { success: false, message: "Gagal menyambung. Periksa internet atau URL." };
    }
  },

  async fetchAll(): Promise<{ staff: Staff[], logs: StatusLog[] }> {
    const apiUrl = this.getApiUrl();
    const localStaff = JSON.parse(localStorage.getItem(STAFF_KEY) || '[]');
    const localLogs = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');

    if (apiUrl) {
      try {
        console.log("Fetching from Google Sheet...");
        const response = await fetch(apiUrl, {
          method: 'POST',
          body: JSON.stringify({ action: 'GET_ALL' })
        });
        
        const data = await response.json();
        
        if (data.error) throw new Error(data.error);

        // Normalize data dengan teliti
        const cleanLogs = (data.logs || []).map((log: any) => ({
            ...log,
            date: normalizeDate(log.date),
            timeSlot: normalizeTimeSlot(log.timeSlot), 
            status: normalizeStatus(log.status)
        }));

        const cleanStaff = data.staff || [];

        localStorage.setItem(STAFF_KEY, JSON.stringify(cleanStaff));
        localStorage.setItem(LOGS_KEY, JSON.stringify(cleanLogs));

        return { staff: cleanStaff, logs: cleanLogs };

      } catch (error) {
        console.error("Fetch Error:", error);
        return { staff: localStaff, logs: localLogs };
      }
    }

    return { staff: localStaff, logs: localLogs };
  },

  async addStaff(name: string, department: string = ''): Promise<Staff> {
    const newStaff: Staff = { id: Date.now().toString(), name, department };
    const currentStaff = JSON.parse(localStorage.getItem(STAFF_KEY) || '[]');
    localStorage.setItem(STAFF_KEY, JSON.stringify([...currentStaff, newStaff]));

    const apiUrl = this.getApiUrl();
    if (apiUrl) {
       fetch(apiUrl, {
          method: 'POST',
          body: JSON.stringify({ action: 'ADD_STAFF', data: newStaff })
       }).catch(e => console.error("Sync Fail", e));
    }
    return newStaff;
  },

  async deleteStaff(id: string) {
    const currentStaff = JSON.parse(localStorage.getItem(STAFF_KEY) || '[]');
    const updated = currentStaff.filter((s: Staff) => s.id !== id);
    localStorage.setItem(STAFF_KEY, JSON.stringify(updated));
    
    const apiUrl = this.getApiUrl();
    if (apiUrl) {
        fetch(apiUrl, {
            method: 'POST',
            body: JSON.stringify({ action: 'DELETE_STAFF', data: { id } })
        }).catch(e => console.error("Sync Fail", e));
    }
  },

  async addLog(log: Omit<StatusLog, 'id' | 'timestamp'>) {
    const normalizedDate = normalizeDate(log.date);
    const newLog: StatusLog = {
      ...log,
      date: normalizedDate,
      id: Date.now().toString(),
      timestamp: Date.now()
    };

    const currentLogs = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');
    const filtered = currentLogs.filter((l: StatusLog) => 
        !(l.staffName.toLowerCase() === log.staffName.toLowerCase() && 
          l.date === normalizedDate && 
          l.timeSlot === log.timeSlot)
    );
    localStorage.setItem(LOGS_KEY, JSON.stringify([...filtered, newLog]));

    const apiUrl = this.getApiUrl();
    if (apiUrl) {
      try {
        await fetch(apiUrl, {
          method: 'POST',
          body: JSON.stringify({ action: 'ADD_LOG', data: newLog })
        });
      } catch (e) {
        alert("Simpan di telefon (Offline). Data akan dihantar kemudian.");
      }
    }
  },
  
  resetAll() {
    if(confirm("Padam semua data dalam aplikasi ini?")) {
        localStorage.clear();
        window.location.reload();
    }
  }
};