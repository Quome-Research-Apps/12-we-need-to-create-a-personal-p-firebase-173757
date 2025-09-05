'use client';

import { useReminders } from '@/hooks/use-reminders';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BellRing } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

export default function ReminderSettings() {
  const { settings, permission, loading, updateSettings, requestPermission } = useReminders();
  
  const handleEnableChange = async (enabled: boolean) => {
    if (enabled) {
      if (permission === 'default') {
        const newPermission = await requestPermission();
        if (newPermission === 'granted') {
          updateSettings({ enabled: true });
        }
      } else if (permission === 'granted') {
        updateSettings({ enabled: true });
      } else {
        // Permission is denied, re-trigger request to show informational toast
        await requestPermission();
      }
    } else {
      updateSettings({ enabled: false });
    }
  };
  
  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ time: e.target.value });
  };
  
  if (loading) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Reminders</CardTitle>
                <CardDescription>Set a daily reminder to log your symptoms.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-10 w-1/2" />
            </CardContent>
        </Card>
    )
  }

  const isBrowserUnsupported = typeof window !== 'undefined' && !('Notification' in window);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Reminders</CardTitle>
        <CardDescription>Set a daily reminder to log your symptoms.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="space-y-0.5">
            <Label htmlFor="reminder-switch" className="text-base font-semibold">
              Enable Daily Reminders
            </Label>
            <p className="text-sm text-muted-foreground">
              Receive a notification at your chosen time.
            </p>
          </div>
          <Switch
            id="reminder-switch"
            checked={settings.enabled && permission === 'granted'}
            onCheckedChange={handleEnableChange}
            disabled={loading || permission === 'denied' || isBrowserUnsupported}
            aria-label="Enable daily reminders"
          />
        </div>

        {isBrowserUnsupported ? (
           <p className="text-sm text-center text-destructive/80 p-4 bg-destructive/10 rounded-md">
            Your browser does not support notifications, so this feature is unavailable.
          </p>
        ) : permission === 'denied' ? (
          <div className="text-center text-sm text-muted-foreground p-4 bg-muted/50 rounded-md">
            <p className="font-semibold">Notification permissions are blocked.</p>
            <p>You'll need to go into your browser's site settings to allow them.</p>
          </div>
        ) : permission === 'default' ? (
             <div className="flex items-start gap-4 rounded-lg border border-primary/50 p-4 bg-primary/10">
                <BellRing className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                    <h4 className="font-semibold text-primary-foreground/90">Enable Notifications</h4>
                    <p className="text-sm text-muted-foreground">To use reminders, you need to grant notification permissions.</p>
                    <Button variant="outline" size="sm" className="mt-3" onClick={requestPermission}>Allow Notifications</Button>
                </div>
            </div>
        ) : null}

        {settings.enabled && permission === 'granted' && !isBrowserUnsupported && (
          <div className="space-y-2 pt-2">
            <Label htmlFor="reminder-time">Reminder time</Label>
            <Input
              id="reminder-time"
              type="time"
              value={settings.time}
              onChange={handleTimeChange}
              className="w-full sm:w-[180px]"
              disabled={loading}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
