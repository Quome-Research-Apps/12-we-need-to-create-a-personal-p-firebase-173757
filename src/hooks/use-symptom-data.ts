'use client';

import { useState, useEffect, useCallback } from 'react';
import type { SymptomEntry } from '@/lib/types';

const STORAGE_KEY = 'healthlocke_symptom_data';

export function useSymptomData() {
  const [entries, setEntries] = useState<SymptomEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(STORAGE_KEY);
      if (item) {
        const parsedData = JSON.parse(item);
        // Ensure data is sorted upon loading
        const sortedData = parsedData.sort((a: SymptomEntry, b: SymptomEntry) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setEntries(sortedData);
      }
    } catch (error) {
      console.error('Error reading from localStorage', error);
      // In case of corrupted data, clear it
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const syncToLocalStorage = (data: SymptomEntry[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error writing to localStorage', error);
    }
  };

  const addEntry = useCallback((newEntry: Omit<SymptomEntry, 'id'>) => {
    setEntries(prevEntries => {
      const entryWithId: SymptomEntry = { ...newEntry, id: new Date().toISOString() + Math.random() };
      const updatedEntries = [...prevEntries, entryWithId].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      syncToLocalStorage(updatedEntries);
      return updatedEntries;
    });
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries(prevEntries => {
      const updatedEntries = prevEntries.filter(entry => entry.id !== id);
      syncToLocalStorage(updatedEntries);
      return updatedEntries;
    });
  }, []);
  
  const clearAllData = useCallback(() => {
    setEntries([]);
    syncToLocalStorage([]);
  }, []);

  return { entries, addEntry, deleteEntry, clearAllData, loading };
}
