export interface InvoiceItem {
  id: string;
  name: string;
  qty: number | string;
  rate: number | string;
  tax: number | string;
  imei?: string;
}
