'use server';

/**
 * @fileOverview Provides personalized remedy suggestions based on user-logged symptoms.
 *
 * - personalizedRemedySuggestions - A function that returns remedy suggestions.
 * - RemedySuggestionsInput - The input type for the personalizedRemedySuggestions function.
 * - RemedySuggestionsOutput - The return type for the personalizedRemedySuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RemedySuggestionsInputSchema = z.object({
  symptoms: z
    .string()
    .describe('A detailed description of the symptoms experienced by the user.'),
});
export type RemedySuggestionsInput = z.infer<typeof RemedySuggestionsInputSchema>;

const RemedySuggestionsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'A list of personalized remedy suggestions based on the symptoms provided.'
    ),
});
export type RemedySuggestionsOutput = z.infer<typeof RemedySuggestionsOutputSchema>;

export async function personalizedRemedySuggestions(
  input: RemedySuggestionsInput
): Promise<RemedySuggestionsOutput> {
  return personalizedRemedySuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'remedySuggestionsPrompt',
  input: {schema: RemedySuggestionsInputSchema},
  output: {schema: RemedySuggestionsOutputSchema},
  prompt: `You are a helpful AI assistant providing remedy suggestions based on user-provided symptoms. Consider that the user will use these suggestions in a conversation with their doctor, so the suggestions should be professional and realistic.

  Symptoms: {{{symptoms}}}

  Provide a list of personalized remedy suggestions.`,
});

const personalizedRemedySuggestionsFlow = ai.defineFlow(
  {
    name: 'personalizedRemedySuggestionsFlow',
    inputSchema: RemedySuggestionsInputSchema,
    outputSchema: RemedySuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
