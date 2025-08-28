'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating an invoice summary in words based on the total amount.
 *
 * - invoiceSummarizer - A function that takes the total amount as input and returns its representation in words.
 * - InvoiceSummarizerInput - The input type for the invoiceSummarizer function.
 * - InvoiceSummarizerOutput - The return type for the invoiceSummarizer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const InvoiceSummarizerInputSchema = z.object({
  totalAmount: z.number().describe('The total amount of the invoice.'),
});
export type InvoiceSummarizerInput = z.infer<typeof InvoiceSummarizerInputSchema>;

const InvoiceSummarizerOutputSchema = z.object({
  summary: z.string().describe('The invoice summary in words.'),
});
export type InvoiceSummarizerOutput = z.infer<typeof InvoiceSummarizerOutputSchema>;

/**
 * Converts a number to its representation in words (Indian numbering system).
 * @param n The number to convert.
 * @returns The number in words, followed by "Rupees Only".
 */
function numberToWords(n: number): string {
  n = Math.round(Number(n) || 0);
  if (n === 0) return 'Zero Rupees Only';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function two(num: number): string {
    if (num < 20) return ones[num];
    const t = Math.floor(num / 10);
    const o = num % 10;
    return tens[t] + (o ? ' ' + ones[o] : '');
  }

  function three(num: number): string {
    const h = Math.floor(num / 100);
    const r = num % 100;
    return (h ? ones[h] + ' Hundred' + (r ? ' ' : '') : '') + (r ? two(r) : '');
  }

  let out = '';
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  const hundred = n;
  if (crore) out += three(crore) + ' Crore ';
  if (lakh) out += three(lakh) + ' Lakh ';
  if (thousand) out += three(thousand) + ' Thousand ';
  if (hundred) out += three(hundred);
  return out.trim() + ' Rupees Only';
}

export async function invoiceSummarizer(input: InvoiceSummarizerInput): Promise<InvoiceSummarizerOutput> {
  return invoiceSummarizerFlow(input);
}

const invoiceSummarizerFlow = ai.defineFlow(
  {
    name: 'invoiceSummarizerFlow',
    inputSchema: InvoiceSummarizerInputSchema,
    outputSchema: InvoiceSummarizerOutputSchema,
  },
  async input => {
    const summary = numberToWords(input.totalAmount);
    return { summary };
  }
);
