'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from './use-toast';

const REMINDER_STORAGE_KEY = 'healthlocke_reminders';

interface ReminderSettings {
  enabled: boolean;
  time: string; // "HH:MM" format
}

export function useReminders() {
  const [settings, setSettings] = useState<ReminderSettings>({
    enabled: false,
    time: '19:00',
  });
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const reminderIntervalId = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // This effect runs only once on mount on the client
    try {
      const item = window.localStorage.getItem(REMINDER_STORAGE_KEY);
      if (item) {
        setSettings(JSON.parse(item));
      }
      if ('Notification' in window) {
        setPermission(Notification.permission);
      }
    } catch (error) {
      console.error('Error reading reminder settings from localStorage', error);
    } finally {
      setLoading(false);
    }

    // Clean up interval on unmount
    return () => {
      if (reminderIntervalId.current) {
        clearInterval(reminderIntervalId.current);
      }
    };
  }, []);
  
  const syncToLocalStorage = (data: ReminderSettings) => {
    try {
      window.localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error writing reminder settings to localStorage', error);
    }
  };
  
  const updateSettings = (newSettings: Partial<ReminderSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      syncToLocalStorage(updated);
      return updated;
    });
  };

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      toast({
        title: 'Unsupported Browser',
        description: 'This browser does not support desktop notifications.',
        variant: 'destructive',
      });
      return 'denied';
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      toast({
        title: 'Permissions Granted',
        description: 'You can now enable reminder notifications.',
      });
    } else if (result === 'denied') {
      toast({
        title: 'Permissions Denied',
        description: 'You will not receive notifications. You may need to change this in your browser settings.',
        variant: 'destructive',
      });
      updateSettings({ enabled: false });
    }
    return result;
  }, [toast]);
  
  useEffect(() => {
    if (reminderIntervalId.current) {
        clearInterval(reminderIntervalId.current);
        reminderIntervalId.current = null;
    }

    if (settings.enabled && permission === 'granted') {
      reminderIntervalId.current = setInterval(() => {
        const now = new Date();
        const [hours, minutes] = settings.time.split(':');
        
        if (now.getHours() === parseInt(hours, 10) && now.getMinutes() === parseInt(minutes, 10)) {
          new Notification('HealthLocke Reminder', {
            body: "It's time to log your daily symptoms!",
            tag: 'healthlocke-reminder', // Prevents multiple notifications if check runs > once per minute
          });
        }
      }, 60000); // Check every minute
    }

  }, [settings.enabled, settings.time, permission]);

  return { settings, permission, loading, updateSettings, requestPermission };
}
