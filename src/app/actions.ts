"use server";

import { invoiceSummarizer } from "@/ai/flows/invoice-summarizer";

export async function getInvoiceSummary(totalAmount: number): Promise<string> {
  if (totalAmount < 0) {
    return "Invalid amount.";
  }
  
  try {
    const result = await invoiceSummarizer({ totalAmount });
    return result.summary;
  } catch (error) {
    console.error("Error summarizing invoice:", error);
    // Fallback to a simpler, non-AI function if the flow fails
    return numberToWords(totalAmount);
  }
}

// A fallback function in case the AI service is unavailable.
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
