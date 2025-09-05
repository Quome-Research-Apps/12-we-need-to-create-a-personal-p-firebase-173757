'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, PlusCircle, X } from 'lucide-react';

import { useSymptomData } from '@/hooks/use-symptom-data';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const symptomLogSchema = z.object({
  date: z.date({
    required_error: 'A date is required.',
  }),
  symptoms: z.array(z.string()).min(1, 'Please enter at least one symptom.'),
  severity: z.number().min(1).max(10),
  notes: z.string().max(500, 'Notes must be 500 characters or less.').optional(),
});

type SymptomLogFormValues = z.infer<typeof symptomLogSchema>;

export default function SymptomLogger() {
  const { addEntry } = useSymptomData();
  const { toast } = useToast();
  const [symptomInput, setSymptomInput] = useState('');

  const form = useForm<SymptomLogFormValues>({
    resolver: zodResolver(symptomLogSchema),
    defaultValues: {
      date: new Date(),
      symptoms: [],
      severity: 5,
      notes: '',
    },
  });
  
  const symptoms = form.watch('symptoms');

  function onSubmit(data: SymptomLogFormValues) {
    addEntry({ ...data, date: data.date.toISOString() });
    toast({
      title: 'Symptom logged',
      description: `Entry for ${format(data.date, 'PPP')} has been saved.`,
    });
    form.reset({
      date: new Date(),
      symptoms: [],
      severity: 5,
      notes: '',
    });
  }
  
  const handleAddSymptom = () => {
    if (symptomInput.trim() && !symptoms.includes(symptomInput.trim())) {
      form.setValue('symptoms', [...symptoms, symptomInput.trim()]);
      setSymptomInput('');
    }
  };

  const handleRemoveSymptom = (symptomToRemove: string) => {
    form.setValue('symptoms', symptoms.filter(s => s !== symptomToRemove));
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline">Log New Entry</CardTitle>
        <CardDescription>Record how you're feeling today.</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-[240px] pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="symptoms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Symptoms</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2">
                       <Input
                         placeholder="e.g., Headache"
                         value={symptomInput}
                         onChange={(e) => setSymptomInput(e.target.value)}
                         onKeyDown={(e) => {
                           if (e.key === 'Enter') {
                             e.preventDefault();
                             handleAddSymptom();
                           }
                         }}
                       />
                       <Button type="button" variant="outline" size="icon" onClick={handleAddSymptom} disabled={!symptomInput.trim()} aria-label="Add symptom">
                         <PlusCircle className="h-4 w-4" />
                       </Button>
                     </div>
                  </FormControl>
                  <div className="flex flex-wrap gap-2 pt-2 min-h-[28px]">
                    {field.value.map((symptom) => (
                      <Badge key={symptom} variant="secondary" className="text-sm">
                        {symptom}
                        <button type="button" onClick={() => handleRemoveSymptom(symptom)} className="ml-2 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2" aria-label={`Remove ${symptom}`}>
                           <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="severity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Severity: {field.value}</FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={10}
                      step={1}
                      value={[field.value]}
                      onValueChange={(value) => field.onChange(value[0])}
                      aria-label={`Severity ${field.value} out of 10`}
                    />
                  </FormControl>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Mild</span>
                    <span>Severe</span>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Any additional details, potential triggers, etc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={form.formState.isSubmitting}>Save Entry</Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
