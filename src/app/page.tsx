"use client";

import React, { useState, useEffect, useRef, useTransition, ChangeEvent } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { InvoiceItem } from '@/types/invoice';
import { getInvoiceSummary } from './actions';
import { Plus, Printer, Trash2, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

const fmt = (n: number) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const initialItems: InvoiceItem[] = [
  { id: crypto.randomUUID(), name: 'iPhone 15 Pro Max', imei: '234534565432567', hsn: '8517', qty: 1, rate: 180000, tax: 18 },
  { id: crypto.randomUUID(), name: '20W USB-C Power Adapter', imei: '', hsn: '8517', qty: 1, rate: 2000, tax: 18 },
];

export default function InvoicePage() {
  // Branding State
  const [logo, setLogo] = useState('https://picsum.photos/130/70');
  const [shopName, setShopName] = useState('Shree Mobile Shop');
  const [shopAddress, setShopAddress] = useState('G/456, Basant Lok Comm, Vasant Vihar, Tardeo Road');
  const [shopContact, setShopContact] = useState('Maharashtra - 400001 • Ph: 111 2222 3333');
  const [slogan, setSlogan] = useState('Get All Your Desired Smart Phones From Apple To Vivo On Huge Discounts And Easy EMI');
  const [gstin, setGstin] = useState('26CORPP9399N1ZA');

  // Customer & Invoice Details State
  const [custName, setCustName] = useState('Ronak Panchal');
  const [custAddr, setCustAddr] = useState('Gujarat');
  const [custPhone, setCustPhone] = useState('-');
  const [custGST, setCustGST] = useState('-');
  const [pos, setPos] = useState('Gujarat (24)');
  const [invNo, setInvNo] = useState('47');
  const [invDate, setInvDate] = useState('2024-02-28');

  // Bank Details State
  const [bankName, setBankName] =useState('ICICI');
  const [bankBranch, setBankBranch] = useState('Surate');
  const [bankAcc, setBankAcc] = useState('2715500356');
  const [bankIfsc, setBankIfsc] = useState('ICIC045F');
  const [bankUpi, setBankUpi] = useState('ifox@icici');
  const [qrCode, setQrCode] = useState('https://picsum.photos/110/110');

  // Items and Totals
  const [items, setItems] = useState<InvoiceItem[]>(initialItems);
  const [totals, setTotals] = useState({ qty: 0, taxable: 0, igst: 0, total: 0 });
  const [summaryInWords, setSummaryInWords] = useState('Zero Rupees Only');
  
  const [isPending, startTransition] = useTransition();
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let sumQty = 0, sumTaxable = 0, sumIgst = 0, sumTotal = 0;

    items.forEach(item => {
      const qty = Number(item.qty) || 0;
      const rate = Number(item.rate) || 0;
      const taxp = Number(item.tax) || 0;

      const taxable = qty * rate;
      const igst = taxable * (taxp / 100);
      const total = taxable + igst;

      sumQty += qty;
      sumTaxable += taxable;
      sumIgst += igst;
      sumTotal += total;
    });

    setTotals({ qty: sumQty, taxable: sumTaxable, igst: sumIgst, total: sumTotal });

    startTransition(async () => {
      const summary = await getInvoiceSummary(sumTotal);
      setSummaryInWords(summary);
    });
  }, [items]);
  
  const handleItemChange = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };
  
  const addRow = () => {
    setItems([...items, { id: crypto.randomUUID(), name: '', hsn: '', qty: 1, rate: 0, tax: 18, imei: '' }]);
  };

  const removeRow = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };
  
  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogo(URL.createObjectURL(file));
    }
  };

  return (
    <div className="bg-white text-black">
      <div className="A4 shadow-lg border border-gray-200">
        <header className="flex items-center gap-4 border-b-2 border-black pb-2.5 mb-2">
          <div className="flex items-center gap-3 grow">
            <Image id="logo" alt="Logo" src={logo} width={130} height={70} style={{ height: '60px', objectFit: 'contain' }} data-ai-hint="logo placeholder" />
            <div className="grow">
              <Input value={shopName} onChange={e => setShopName(e.target.value)} className="h-auto p-0 text-2xl font-bold border-none rounded-none font-headline text-primary focus-visible:ring-0" />
              <div className="text-gray-600 text-[12px]">
                 <Input value={shopAddress} onChange={e => setShopAddress(e.target.value)} className="h-auto p-0 border-none rounded-none focus-visible:ring-0" />
                 <Input value={shopContact} onChange={e => setShopContact(e.target.value)} className="h-auto p-0 border-none rounded-none focus-visible:ring-0" />
              </div>
            </div>
          </div>
          <div className="flex">
            <Image data-ai-hint="apple brand" src="https://upload.wikimedia.org/wikipedia/commons/a/a0/Apple_logo_black.svg" alt="Apple Logo" width={22} height={22} className="h-[22px] ml-1.5 opacity-80" />
            <Image data-ai-hint="samsung brand" src="https://upload.wikimedia.org/wikipedia/commons/2/2d/Samsung_logo_blue.svg" alt="Samsung Logo" width={70} height={22} className="h-[22px] ml-1.5 opacity-80" />
          </div>
        </header>
        <div className="py-1.5 my-1.5 text-center text-xs border-t border-b border-black">
          <Input value={slogan} onChange={e => setSlogan(e.target.value)} className="h-auto p-0 text-center border-none rounded-none focus-visible:ring-0" />
        </div>

        <div className="grid items-center grid-cols-[1fr_auto_1fr] gap-2 p-1 px-2 my-2 border border-black">
          <div className="flex items-center text-sm">
            <b className="font-bold">GSTIN :</b>
            <Input id="gstin" value={gstin} onChange={e => setGstin(e.target.value)} className="h-auto p-0 pl-1 border-none rounded-none editable-field-no-border focus-visible:ring-0" />
          </div>
          <div className="text-lg font-extrabold tracking-wide text-center font-headline text-primary">TAX INVOICE</div>
          <div className="text-xs font-bold text-right">ORIGINAL FOR RECIPIENT</div>
        </div>

        <div className="mb-2 border border-black">
          <div className="p-1 font-bold text-center bg-blue-100 border-b border-black">Customer Detail</div>
          <div className="grid grid-cols-[2fr_1fr_1fr]">
            <div className="p-1.5">
              <label className="font-bold">Name</label>
              <Input value={custName} onChange={e => setCustName(e.target.value)} className="editable-field" />
              <label className="block mt-1.5 font-bold">Address</label>
              <Textarea value={custAddr} onChange={e => setCustAddr(e.target.value)} className="editable-field" />
              <div className="flex gap-4 mt-1.5">
                <div className="grow">
                  <label className="font-bold">PHONE</label>
                  <Input value={custPhone} onChange={e => setCustPhone(e.target.value)} className="editable-field" />
                </div>
                <div className="grow">
                  <label className="font-bold">GSTIN</label>
                  <Input value={custGST} onChange={e => setCustGST(e.target.value)} className="editable-field" />
                </div>
              </div>
              <label className="block mt-1.5 font-bold">Place of Supply</label>
              <Input value={pos} onChange={e => setPos(e.target.value)} className="editable-field" />
            </div>
            <div className="p-1.5 border-l border-black">
              <label className="font-bold">Invoice No.</label>
              <Input value={invNo} onChange={e => setInvNo(e.target.value)} className="editable-field" />
            </div>
            <div className="p-1.5 border-l border-black">
              <label className="font-bold">Invoice Date</label>
              <Input type="date" value={invDate} onChange={e => setInvDate(e.target.value)} className="editable-field" />
            </div>
          </div>
        </div>

        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr className="bg-blue-100">
              <th className="w-[34px] border border-black p-1.5 font-bold text-center">Sr. No.</th>
              <th className="border border-black p-1.5 font-bold text-center">Name of Product / Service</th>
              <th className="w-[78px] border border-black p-1.5 font-bold text-center">HSN/SAC</th>
              <th className="w-[64px] border border-black p-1.5 font-bold text-center">Qty</th>
              <th className="w-[110px] border border-black p-1.5 font-bold text-center">Rate</th>
              <th className="w-[120px] border border-black p-1.5 font-bold text-center">Taxable Value</th>
              <th className="w-[58px] border border-black p-1.5 font-bold text-center">IGST %</th>
              <th className="w-[120px] border border-black p-1.5 font-bold text-center">Amount</th>
              <th className="w-[120px] border border-black p-1.5 font-bold text-center">Total</th>
              <th className="w-[42px] border border-black p-1.5 font-bold text-center no-print"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => {
              const taxable = (Number(item.qty) || 0) * (Number(item.rate) || 0);
              const igst = taxable * ((Number(item.tax) || 0) / 100);
              const total = taxable + igst;

              return (
              <tr key={item.id}>
                <td className="text-center border border-black p-1.5">{i + 1}</td>
                <td className="border border-black p-1.5">
                  <Textarea value={item.name} onChange={e => handleItemChange(item.id, 'name', e.target.value)} placeholder="Item name" className="p-1 text-sm editable-field" rows={1} />
                  <Input value={item.imei} onChange={e => handleItemChange(item.id, 'imei', e.target.value)} placeholder="IMEI (optional)" className="p-1 mt-1 text-xs editable-field" />
                </td>
                <td className="border border-black p-1.5"><Input value={item.hsn} onChange={e => handleItemChange(item.id, 'hsn', e.target.value)} className="w-full text-center editable-field" /></td>
                <td className="border border-black p-1.5"><Input type="number" value={item.qty} onChange={e => handleItemChange(item.id, 'qty', e.target.value)} className="w-full text-center editable-field" /></td>
                <td className="border border-black p-1.5"><Input type="number" value={item.rate} onChange={e => handleItemChange(item.id, 'rate', e.target.value)} className="w-full text-right editable-field" /></td>
                <td className="text-right border border-black p-1.5">{fmt(taxable)}</td>
                <td className="border border-black p-1.5"><Input type="number" value={item.tax} onChange={e => handleItemChange(item.id, 'tax', e.target.value)} className="w-full text-center editable-field" /></td>
                <td className="text-right border border-black p-1.5">{fmt(igst)}</td>
                <td className="text-right border border-black p-1.5">{fmt(total)}</td>
                <td className="text-center border border-black p-1.5 no-print"><Button size="icon" variant="destructive" className="w-8 h-8" onClick={() => removeRow(item.id)}><Trash2 className="w-4 h-4" /></Button></td>
              </tr>
            )})}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="font-bold text-right border border-black p-1.5">Total</td>
              <td className="font-bold text-center border border-black p-1.5">{totals.qty}</td>
              <td className="border border-black p-1.5"></td>
              <td className="font-bold text-right border border-black p-1.5">{fmt(totals.taxable)}</td>
              <td className="border border-black p-1.5"></td>
              <td className="font-bold text-right border border-black p-1.5">{fmt(totals.igst)}</td>
              <td className="font-bold text-right border border-black p-1.5">{fmt(totals.total)}</td>
              <td className="border border-black p-1.5 no-print"></td>
            </tr>
          </tfoot>
        </table>

        <div className="flex gap-2 my-2.5 no-print">
          <Button onClick={addRow}><Plus className="w-4 h-4 mr-2" />Add Item</Button>
          <Button onClick={() => window.print()} variant="secondary"><Printer className="w-4 h-4 mr-2" />Print</Button>
          <Button onClick={() => logoInputRef.current?.click()} variant="outline"><Upload className="w-4 h-4 mr-2"/>Upload Logo</Button>
          <input id="logoInput" type="file" accept="image/*" className="hidden" ref={logoInputRef} onChange={handleLogoUpload}/>
        </div>
        
        <div className="grid grid-cols-[1fr_330px] border border-black mt-2">
            <div className="p-1.5 border-r border-black">
                <div className="mb-1.5 font-bold text-center">Total in words</div>
                <div id="inWords" className="text-sm">{isPending ? 'Calculating...' : summaryInWords}</div>
            </div>
            <div className="p-0">
                <table className="w-full">
                    <tbody>
                        <tr><td className="border-b border-black p-1.5">Taxable Amount</td><td id="txTaxable" className="text-right border-b border-black p-1.5">{fmt(totals.taxable)}</td></tr>
                        <tr><td className="border-b border-black p-1.5">Add : IGST</td><td id="txIGST" className="text-right border-b border-black p-1.5">{fmt(totals.igst)}</td></tr>
                        <tr><td className="border-b border-black p-1.5">Total Tax</td><td id="txTotalTax" className="text-right border-b border-black p-1.5">{fmt(totals.igst)}</td></tr>
                        <tr><td className="font-bold text-lg p-1.5">Total Amount After Tax</td><td id="txGrand" className="text-right font-bold text-lg p-1.5">{fmt(totals.total)}</td></tr>
                        <tr><td className="text-gray-500 p-1.5 text-xs">(E. & O.E.)</td><td></td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="border border-black">
            <div className="p-1 font-bold text-center bg-blue-100 border-b border-black">Bank Details</div>
            <div className="p-1.5">
              <div className="flex gap-3">
                <div className="grow">
                    <div><label className='font-bold'>Name</label><Input value={bankName} onChange={e => setBankName(e.target.value)} className="editable-field" /></div>
                    <div className="mt-1.5"><label className='font-bold'>Branch</label><Input value={bankBranch} onChange={e => setBankBranch(e.target.value)} className="editable-field" /></div>
                    <div className="mt-1.5"><label className='font-bold'>Acc. Number</label><Input value={bankAcc} onChange={e => setBankAcc(e.target.value)} className="editable-field font-code" /></div>
                    <div className="mt-1.5"><label className='font-bold'>IFSC</label><Input value={bankIfsc} onChange={e => setBankIfsc(e.target.value)} className="editable-field font-code" /></div>
                    <div className="mt-1.5"><label className='font-bold'>UPI ID</label><Input value={bankUpi} onChange={e => setBankUpi(e.target.value)} className="editable-field" /></div>
                </div>
                <div className="flex flex-col items-center justify-center gap-3 shrink-0">
                  <Image id="qr" src={qrCode} alt="QR Code" width={110} height={110} className="object-cover border border-black" data-ai-hint="payment QR" />
                  <b className="text-sm">Pay using UPI</b>
                </div>
              </div>
            </div>
          </div>
          <div className="border border-black">
            <div className="p-1 font-bold text-center bg-blue-100 border-b border-black">For {shopName}</div>
            <div className="p-1.5 min-h-[130px] flex flex-col justify-between">
              <div className="text-xs text-center text-gray-500">
                Certified that the particulars given above are true and correct.
              </div>
              <div className="pt-1.5 mt-9 text-xs text-center border-t border-black">Authorised Signatory</div>
            </div>
          </div>
        </div>
        
        <div className="mt-2 border border-black">
          <div className="p-1 font-bold text-center bg-blue-100 border-b border-black">Terms and Conditions</div>
          <div className="p-1.5 text-xs">
            Subject to Maharashtra Junction.<br/>
            Our Responsibility Ceases as soon as goods leaves our Premises.<br/>
            Goods once sold will not taken back.<br/>
            Delivery Ex-Premises.
          </div>
        </div>
      </div>
    </div>
  );
}
