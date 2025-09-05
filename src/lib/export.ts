import type { SymptomEntry } from './types';

function convertToCSV(data: SymptomEntry[]): string {
  if (!data || data.length === 0) {
    return "";
  }
  
  const headers = ['id', 'date', 'symptoms', 'severity', 'notes'];
  const csvRows = [headers.join(',')];

  for (const row of data) {
    const values = headers.map(header => {
      const key = header as keyof SymptomEntry;
      let value = row[key];
      
      if (key === 'symptoms' && Array.isArray(value)) {
        value = value.join('; ');
      }
      
      let escaped = ('' + value).replace(/"/g, '""');
      if (escaped.includes(',')) {
        escaped = `"${escaped}"`;
      }
      return escaped;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}

export function downloadAsCsv(data: SymptomEntry[], filename: string) {
  const csvString = convertToCSV(data);
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement("a");
  if (link.download !== undefined) { 
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
