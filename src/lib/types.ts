export interface SymptomEntry {
  id: string;
  date: string; // ISO string
  symptoms: string[];
  severity: number;
  notes: string;
}
