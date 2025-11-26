export enum TimeSlot {
  PAGI = '8:00 AM',
  PETANG = '3:00 PM',
  MALAM = '10:00 PM'
}

export enum MainStatus {
  SELAMAT = 'Selamat',
  TERKESAN = 'Terkesan Banjir'
}

export enum SubStatus {
  NA = 'N/A', // For Safe status
  PPS = 'Di Pusat Pemindahan Sementara (PPS)',
  RUMAH = 'Berada Di Rumah (Tingkat Atas/Selamat)',
  TERKANDAS = 'Terkandas Di Laluan'
}

export interface Staff {
  id: string;
  name: string;
  department?: string;
}

export interface StatusLog {
  id: string;
  staffId: string;
  staffName: string; // Denormalized for easier export
  date: string; // ISO Date string YYYY-MM-DD
  timeSlot: TimeSlot;
  status: MainStatus;
  subStatus: SubStatus;
  timestamp: number; // Submission time
  notes?: string;
}

export interface DailyReport {
  date: string;
  logs: StatusLog[];
}