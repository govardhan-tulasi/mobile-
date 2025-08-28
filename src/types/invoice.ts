export interface InvoiceItem {
  id: string;
  name: string;
  hsn: string;
  qty: number | string;
  rate: number | string;
  tax: number | string;
  imei?: string;
}
