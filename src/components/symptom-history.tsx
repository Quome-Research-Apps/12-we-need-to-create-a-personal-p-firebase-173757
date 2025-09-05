'use client';

import { useState, useMemo } from 'react';
import { useSymptomData } from '@/hooks/use-symptom-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DateRange } from 'react-day-picker';
import { addDays, format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon, Trash2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChartContainer, ChartConfig, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

const chartConfig = {
  severity: {
    label: "Severity",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig

export default function SymptomHistory() {
  const { entries, loading, deleteEntry } = useSymptomData();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), -30),
    to: new Date(),
  });
  const [selectedSymptom, setSelectedSymptom] = useState<string>('all');
  
  const uniqueSymptoms = useMemo(() => ['all', ...Array.from(new Set(entries.flatMap(e => e.symptoms)))], [entries]);

  const filteredEntries = useMemo(() => {
    return entries
      .filter(entry => {
        const entryDate = new Date(entry.date);
        const from = dateRange?.from ? new Date(dateRange.from.setHours(0,0,0,0)) : null;
        const to = dateRange?.to ? new Date(dateRange.to.setHours(23,59,59,999)) : null;
        if (from && entryDate < from) return false;
        if (to && entryDate > to) return false;
        return true;
      })
      .filter(entry => {
        if (selectedSymptom === 'all') return true;
        return entry.symptoms.includes(selectedSymptom);
      });
  }, [entries, dateRange, selectedSymptom]);

  const chartData = useMemo(() => {
     return filteredEntries.map(entry => ({
         date: format(new Date(entry.date), 'MMM d'),
         severity: entry.severity
     })).reverse();
  }, [filteredEntries]);
  
  const handleDelete = (id: string) => {
    deleteEntry(id);
    toast({
        title: "Entry Deleted",
        description: "The symptom log has been removed."
    })
  }

  if (loading) {
      return (
        <div className="space-y-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-80 w-full" />
        </div>
      )
  }
  
  if (entries.length === 0 && !loading) {
      return (
        <div className="flex flex-col items-center justify-center text-center py-16 border-2 border-dashed rounded-lg bg-card">
            <h2 className="text-xl font-semibold font-headline">No History Found</h2>
            <p className="text-muted-foreground mt-2">Start logging your symptoms on the dashboard to see your history here.</p>
        </div>
      )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="font-headline">Filters</CardTitle>
            <CardDescription>Refine your view</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
             <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-[260px] justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(dateRange.from, "LLL dd, y")
                      )
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
              <Select value={selectedSymptom} onValueChange={setSelectedSymptom}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Select a symptom" />
                  </SelectTrigger>
                  <SelectContent>
                      {uniqueSymptoms.map(symptom => (
                          <SelectItem key={symptom} value={symptom}>{symptom === 'all' ? 'All Symptoms' : symptom}</SelectItem>
                      ))}
                  </SelectContent>
              </Select>
          </div>
        </CardHeader>
      </Card>

      <Card>
          <CardHeader>
              <CardTitle className="font-headline">Severity Trend</CardTitle>
              <CardDescription>
                  Showing severity for {selectedSymptom === 'all' ? 'all symptoms' : `"${selectedSymptom}"`}.
              </CardDescription>
          </CardHeader>
          <CardContent>
              {filteredEntries.length > 0 ? (
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <ResponsiveContainer>
                        <BarChart accessibilityLayer data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                            dataKey="date"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            />
                            <YAxis domain={[0, 10]} allowDecimals={false}/>
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="severity" fill="var(--color-severity)" radius={4} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>
              ) : (
                  <p className="text-center text-muted-foreground py-12">No data for selected filters.</p>
              )}
          </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="font-headline">Detailed Logs</CardTitle>
        </CardHeader>
        <CardContent>
           {filteredEntries.length > 0 ? (
                <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Symptoms</TableHead>
                            <TableHead>Severity</TableHead>
                            <TableHead>Notes</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredEntries.map(entry => (
                            <TableRow key={entry.id}>
                                <TableCell className="whitespace-nowrap">{format(new Date(entry.date), 'PPP')}</TableCell>
                                <TableCell className="max-w-xs"><div className="flex flex-wrap gap-1">{entry.symptoms.map(s => <Badge key={s} variant="secondary">{s}</Badge>)}</div></TableCell>
                                <TableCell>{entry.severity}/10</TableCell>
                                <TableCell className="max-w-sm"><p className="truncate">{entry.notes || 'N/A'}</p></TableCell>
                                <TableCell className="text-right">
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" aria-label="Delete entry">
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete this symptom entry.
                                            </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(entry.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                </div>
            ) : (
                <p className="text-center text-muted-foreground py-12">No data for selected filters.</p>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
