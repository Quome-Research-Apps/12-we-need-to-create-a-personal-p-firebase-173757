'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFlow } from '@genkit-ai/next/react';
import { personalizedRemedySuggestions } from '@/ai/flows/personalized-remedy-suggestions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Wand2 } from 'lucide-react';

const suggestionSchema = z.object({
    symptoms: z.string().min(10, 'Please describe your symptoms in at least 10 characters.'),
});

type SuggestionFormValues = z.infer<typeof suggestionSchema>;

export default function SuggestionGenerator() {
  const [generate, { data, error, state }] = useFlow(personalizedRemedySuggestions);
  
  const form = useForm<SuggestionFormValues>({
    resolver: zodResolver(suggestionSchema),
    defaultValues: {
        symptoms: ''
    }
  });

  function onSubmit(values: SuggestionFormValues) {
    generate(values);
  }

  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Describe Your Symptoms</CardTitle>
                <CardDescription>Provide a detailed description of what you are experiencing. The more detail, the better the suggestions.</CardDescription>
            </CardHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardContent>
                        <FormField
                            control={form.control}
                            name="symptoms"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel className="sr-only">Symptoms</FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="e.g., I've had a persistent dull headache behind my eyes for the last 3 days. It gets worse in the afternoon..."
                                        rows={6}
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={state === 'loading'}>
                            {state === 'loading' ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Wand2 className="mr-2 h-4 w-4" />
                            )}
                            Get Suggestions
                        </Button>
                    </CardFooter>
                </form>
            </Form>
        </Card>

        {state === 'loading' && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Generating suggestions...</p>
            </div>
        )}
        
        {error && (
            <Card className="border-destructive bg-destructive/10">
                <CardHeader>
                    <CardTitle className="text-destructive">An Error Occurred</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>{error.message || 'Failed to generate suggestions. Please try again.'}</p>
                </CardContent>
            </Card>
        )}

        {data && (
            <Card className="animate-in fade-in">
                <CardHeader>
                    <CardTitle className="font-headline">Suggested Remedies</CardTitle>
                    <CardDescription>Here are some potential remedies and topics to discuss with your doctor.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="prose prose-sm max-w-none prose-p:my-2 prose-ul:my-2 prose-li:my-1 whitespace-pre-wrap">
                        {data.suggestions}
                    </div>
                </CardContent>
            </Card>
        )}
    </div>
  );
}
