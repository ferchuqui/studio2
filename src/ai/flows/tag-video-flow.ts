'use server';
/**
 * @fileOverview A flow for suggesting tags for a YouTube video.
 *
 * - suggestTags - A function that suggests tags based on video title and description.
 * - SuggestTagsInput - The input type for the suggestTags function.
 * - SuggestTagsOutput - The return type for the suggestTags function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SuggestTagsInputSchema = z.object({
  videoTitle: z.string().describe('The title of the YouTube video.'),
  videoDescription: z.string().optional().describe('The description of the YouTube video.'),
});
export type SuggestTagsInput = z.infer<typeof SuggestTagsInputSchema>;

const SuggestTagsOutputSchema = z.object({
  tags: z.array(z.string()).describe('An array of 3-5 relevant, single-word or two-word tags for the video.'),
});
export type SuggestTagsOutput = z.infer<typeof SuggestTagsOutputSchema>;

export async function suggestTags(input: SuggestTagsInput): Promise<SuggestTagsOutput> {
  return suggestTagsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTagsPrompt',
  input: { schema: SuggestTagsInputSchema },
  output: { schema: SuggestTagsOutputSchema },
  prompt: `You are an expert at categorizing YouTube videos. Based on the provided video title and description, generate a list of 3 to 5 relevant tags to help organize it. The tags should be concise, in lowercase, and ideally one or two words long.

Video Title: {{{videoTitle}}}
{{#if videoDescription}}
Video Description: {{{videoDescription}}}
{{/if}}`,
});

const suggestTagsFlow = ai.defineFlow(
  {
    name: 'suggestTagsFlow',
    inputSchema: SuggestTagsInputSchema,
    outputSchema: SuggestTagsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
