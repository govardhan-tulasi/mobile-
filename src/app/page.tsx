"use client";

import React, { useState, useEffect, useTransition, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { InvoiceItem } from '@/types/invoice';
import { getInvoiceSummary } from './actions';
import { Plus, Printer, Trash2, Upload } from 'lucide-react';

const fmt = (n: number) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const initialItems: InvoiceItem[] = [
  { id: crypto.randomUUID(), name: 'iPhone 15 Pro Max', qty: 1, rate: 180000 },
  { id: crypto.randomUUID(), name: '20W USB-C Power Adapter', qty: 1, rate: 2000 },
];

export default function InvoicePage() {
  // Branding State
  const [logo, setLogo] = useState('https://picsum.photos/130/70');
  const [shopName, setShopName] = useState('Shree Mobile Shop');
  const [shopAddress, setShopAddress] = useState('G/456, Basant Lok Comm, Vasant Vihar, Tardeo Road');
  const [shopContact, setShopContact] = useState('Maharashtra - 400001 • Ph: 111 2222 3333');
  const [slogan, setSlogan] = useState('Get All Your Desired Smart Phones From Apple To Vivo On Huge Discounts And Easy EMI');
  const [gstin, setGstin] = useState('26CORPP9399N1ZA');
  
  const logoInputRef = useRef<HTMLInputElement>(null);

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

  // Items and Totals
  const [items, setItems] = useState<InvoiceItem[]>(initialItems);
  const [igstPercentage, setIgstPercentage] = useState(18);
  const [advanceAmount, setAdvanceAmount] = useState(0);
  const [totals, setTotals] = useState({ qty: 0, taxable: 0, igst: 0, total: 0, balance: 0 });
  const [summaryInWords, setSummaryInWords] = useState('Zero Rupees Only');
  
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let sumQty = 0, sumTaxable = 0;

    items.forEach(item => {
      const qty = Number(item.qty) || 0;
      const rate = Number(item.rate) || 0;
      
      const taxable = qty * rate;

      sumQty += qty;
      sumTaxable += taxable;
    });
    
    const igst = sumTaxable * (Number(igstPercentage) / 100);
    const sumTotal = sumTaxable + igst;
    const balance = sumTotal - (Number(advanceAmount) || 0);

    setTotals({ qty: sumQty, taxable: sumTaxable, igst: igst, total: sumTotal, balance: balance });

    startTransition(async () => {
      const summary = await getInvoiceSummary(sumTotal);
      setSummaryInWords(summary);
    });
  }, [items, igstPercentage, advanceAmount]);
  
  const handleItemChange = (id: string, field: keyof Omit<InvoiceItem, 'id'>, value: string | number) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };
  
  const addRow = () => {
    setItems([...items, { id: crypto.randomUUID(), name: '', qty: 1, rate: 0 }]);
  };

  const removeRow = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };
  
  const handlePrint = () => {
    window.print();
  };
  
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-gray-100 text-gray-800 font-body">
      <div className="A4 bg-white shadow-lg border border-gray-200">
        <header className="flex items-center gap-4 border-b-2 border-gray-800 pb-2.5 mb-2">
          <div className="flex items-center gap-4 grow">
            <div className="relative group/logo w-[130px] h-[70px]">
              <Image id="logo" alt="Logo" src={logo} layout="fill" objectFit="contain" data-ai-hint="logo placeholder" />
              <Button
                size="icon"
                variant="outline"
                className="absolute inset-0 w-full h-full bg-black/50 text-white opacity-0 group-hover/logo:opacity-100 transition-opacity no-print"
                onClick={() => logoInputRef.current?.click()}
              >
                <Upload className="w-6 h-6" />
                <span className="sr-only">Upload Logo</span>
              </Button>
              <input
                type="file"
                ref={logoInputRef}
                onChange={handleLogoUpload}
                className="hidden"
                accept="image/*"
              />
            </div>
            <div className="grow text-center">
              <Input value={shopName} onChange={e => setShopName(e.target.value)} className="h-auto p-0 text-3xl font-bold border-none rounded-none font-headline text-primary focus-visible:ring-0 text-center" />
              <div className="text-gray-500 text-xs mt-1">
                 <Input value={shopAddress} onChange={e => setShopAddress(e.target.value)} className="w-full h-auto p-0 border-none rounded-none focus-visible:ring-0 text-center" />
                 <Input value={shopContact} onChange={e => setShopContact(e.target.value)} className="w-full h-auto p-0 border-none rounded-none focus-visible:ring-0 text-center" />
              </div>
            </div>
          </div>
        </header>
        <div className="py-2 my-2 text-center text-xs italic border-t border-b border-gray-300">
          <Input value={slogan} onChange={e => setSlogan(e.target.value)} className="w-full h-auto p-0 text-center border-none rounded-none focus-visible:ring-0" />
        </div>

        <div className="grid items-center grid-cols-[1fr_auto_1fr] gap-2 p-1 px-2 my-2 border border-gray-400 rounded-md">
          <div className="flex items-center text-sm">
            <b className="font-semibold">GSTIN:</b>
            <Input id="gstin" value={gstin} onChange={e => setGstin(e.target.value)} className="h-auto p-0 pl-2 font-code border-none rounded-none editable-field-no-border focus-visible:ring-0" />
          </div>
          <div className="text-xl font-extrabold tracking-wider text-center font-headline text-primary">TAX INVOICE</div>
          <div className="text-xs font-bold text-right text-gray-600">ORIGINAL FOR RECIPIENT</div>
        </div>

        <div className="mb-2 border border-gray-300 rounded-md">
          <div className="p-1.5 font-bold text-center bg-secondary border-b border-gray-300 rounded-t-md">Customer Detail</div>
          <div className="grid grid-cols-[2fr_1fr_1fr]">
            <div className="p-2">
              <label className="font-semibold">Name</label>
              <Input value={custName} onChange={e => setCustName(e.target.value)} className="w-full editable-field" />
              <label className="block mt-2 font-semibold">Address</label>
              <Textarea value={custAddr} onChange={e => setCustAddr(e.target.value)} className="w-full editable-field" />
              <div className="flex gap-4 mt-2">
                <div className="grow">
                  <label className="font-semibold">PHONE</label>
                  <Input value={custPhone} onChange={e => setCustPhone(e.target.value)} className="w-full editable-field" />
                </div>
                <div className="grow">
                  <label className="font-semibold">GSTIN</label>
                  <Input value={custGST} onChange={e => setCustGST(e.target.value)} className="w-full editable-field" />
                </div>
              </div>
              <label className="block mt-2 font-semibold">Place of Supply</label>
              <Input value={pos} onChange={e => setPos(e.target.value)} className="w-full editable-field" />
            </div>
            <div className="p-2 border-l border-gray-300">
              <label className="font-semibold">Invoice No.</label>
              <Input value={invNo} onChange={e => setInvNo(e.target.value)} className="w-full editable-field" />
            </div>
            <div className="p-2 border-l border-gray-300">
              <label className="font-semibold">Invoice Date</label>
              <Input type="date" value={invDate} onChange={e => setInvDate(e.target.value)} className="w-full editable-field" />
            </div>
          </div>
        </div>

        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr className="bg-secondary">
              <th className="w-[40px] border border-gray-300 p-2 font-bold text-center">S.No</th>
              <th className="w-[300px] border border-gray-300 p-2 font-bold text-left">Description</th>
              <th className="w-[64px] border border-gray-300 p-2 font-bold text-center">Qty</th>
              <th className="w-[110px] border border-gray-300 p-2 font-bold text-center">Rate</th>
              <th className="w-[120px] border border-gray-300 p-2 font-bold text-right">Amount</th>
              <th className="w-[42px] border border-gray-300 p-2 font-bold text-center no-print"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => {
              const amount = (Number(item.qty) || 0) * (Number(item.rate) || 0);

              return (
              <tr key={item.id}>
                <td className="text-center border border-gray-300 p-2">{i + 1}</td>
                <td className="border border-gray-300 p-2">
                  <Textarea value={item.name} onChange={e => handleItemChange(item.id, 'name', e.target.value)} placeholder="Item name" className="w-full p-1 text-sm editable-field" rows={1} />
                </td>
                <td className="border border-gray-300 p-2"><Input type="number" value={item.qty} onChange={e => handleItemChange(item.id, 'qty', e.target.value)} className="w-full text-center editable-field" /></td>
                <td className="border border-gray-300 p-2"><Input type="number" value={item.rate} onChange={e => handleItemChange(item.id, 'rate', e.target.value)} className="w-full text-right editable-field" /></td>
                <td className="text-right border border-gray-300 p-2">{fmt(amount)}</td>
                <td className="text-center border border-gray-300 p-2 no-print"><Button size="icon" variant="destructive" className="w-8 h-8" onClick={() => removeRow(item.id)}><Trash2 className="w-4 h-4" /></Button></td>
              </tr>
            )})}
          </tbody>
          <tfoot>
            <tr className="bg-secondary">
                <td colSpan={3} className="font-bold text-left border border-gray-300 p-2 border-x">
                  <div className="flex items-center justify-start">
                    Add: IGST @ 
                    <Input 
                        type="number" 
                        value={igstPercentage} 
                        onChange={e => setIgstPercentage(parseFloat(e.target.value) || 0)} 
                        className="w-16 text-center editable-field inline-block ml-2 mr-1 h-auto p-1" 
                    /> %
                  </div>
                </td>
                <td colSpan={2} className="font-bold text-right border border-gray-300 p-2">{fmt(totals.igst)}</td>
                <td className="border border-gray-300 p-2 no-print"></td>
            </tr>
            <tr className="bg-secondary">
              <td colSpan={2} className="font-bold text-left border border-gray-300 p-2">Total</td>
              <td className="font-bold text-center border border-gray-300 p-2">{totals.qty}</td>
              <td className="font-bold text-right border border-gray-300 p-2"></td>
              <td className="font-bold text-right border border-gray-300 p-2">{fmt(totals.total)}</td>
              <td className="border border-gray-300 p-2 no-print"></td>
            </tr>
            <tr className="bg-secondary">
                <td colSpan={4} className="font-bold text-right border border-gray-300 p-2">Advance amount</td>
                <td className="font-bold text-right border border-gray-300 p-2">
                    <Input 
                        type="number" 
                        value={advanceAmount} 
                        onChange={e => setAdvanceAmount(parseFloat(e.target.value) || 0)} 
                        className="w-full text-right editable-field"
                    />
                </td>
                <td className="border border-gray-300 p-2 no-print"></td>
            </tr>
            <tr className="bg-secondary">
                <td colSpan={4} className="font-bold text-right border border-gray-300 p-2">Balance amount</td>
                <td className="font-bold text-right border border-gray-300 p-2">{fmt(totals.balance)}</td>
                <td className="border border-gray-300 p-2 no-print"></td>
            </tr>
          </tfoot>
        </table>

        <div className="flex gap-2 my-4 no-print">
          <Button onClick={addRow}><Plus className="w-4 h-4 mr-2" />Add Item</Button>
          <Button onClick={handlePrint} variant="outline"><Printer className="w-4 h-4 mr-2" />Print</Button>
        </div>
        
        <div className="grid grid-cols-[1fr_330px] border border-gray-300 rounded-md mt-2">
            <div className="p-2 border-r border-gray-300">
                <div className="mb-1.5 font-bold text-center">Total in words</div>
                <div id="inWords" className="text-sm font-semibold">{isPending ? 'Calculating...' : summaryInWords}</div>
            </div>
            <div className="p-0">
                <table className="w-full">
                    <tbody>
                        <tr><td className="border-b border-gray-300 p-2">Taxable Amount</td><td id="txTaxable" className="text-right border-b border-gray-300 p-2">{fmt(totals.taxable)}</td></tr>
                        <tr><td className="border-b border-gray-300 p-2">Add: IGST</td><td id="txIGST" className="text-right border-b border-gray-300 p-2">{fmt(totals.igst)}</td></tr>
                        <tr><td className="border-b border-gray-300 p-2">Total Tax</td><td id="txTotalTax" className="text-right border-b border-gray-300 p-2">{fmt(totals.igst)}</td></tr>
                        <tr><td className="font-bold text-lg p-2">Total Amount After Tax</td><td id="txGrand" className="text-right font-bold text-lg p-2">{fmt(totals.total)}</td></tr>
                        <tr><td className="text-gray-500 p-2 text-xs">(E. & O.E.)</td><td></td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="border border-gray-300 rounded-md">
            <div className="p-1.5 font-bold text-center bg-secondary border-b border-gray-300 rounded-t-md">Bank Details</div>
            <div className="p-2">
              <div className="flex gap-3">
                <div className="grow">
                    <div className="mb-0.5"><label className='font-semibold'>Name</label><Input value={bankName} onChange={e => setBankName(e.target.value)} className="w-full editable-field" /></div>
                    <div className="mb-0.5"><label className='font-semibold'>Branch</label><Input value={bankBranch} onChange={e => setBankBranch(e.target.value)} className="w-full editable-field" /></div>
                    <div className="mb-0.5"><label className='font-semibold'>Acc. Number</label><Input value={bankAcc} onChange={e => setBankAcc(e.target.value)} className="w-full font-code editable-field" /></div>
                    <div className="mb-0.5"><label className='font-semibold'>IFSC</label><Input value={bankIfsc} onChange={e => setBankIfsc(e.target.value)} className="w-full font-code editable-field" /></div>
                    <div className="mb-0.5"><label className='font-semibold'>UPI ID</label><Input value={bankUpi} onChange={e => setBankUpi(e.target.value)} className="w-full editable-field" /></div>
                </div>
              </div>
            </div>
          </div>
          <div className="border border-gray-300 rounded-md">
            <div className="p-1.5 font-bold text-center bg-secondary border-b border-gray-300 rounded-t-md">For {shopName}</div>
            <div className="p-2 min-h-[140px] flex flex-col justify-between">
              <div className="text-xs text-center text-gray-500">
                Certified that the particulars given above are true and correct.
              </div>
              <div className="pt-2 mt-9 text-xs text-center border-t border-gray-400">Authorised Signatory</div>
            </div>
          </div>
        </div>
        
        <div className="mt-2 border border-gray-300 rounded-md">
          <div className="p-1.5 font-bold text-center bg-secondary border-b border-gray-300 rounded-t-md">Terms and Conditions</div>
          <div className="p-2 text-xs">
            Subject to Maharashtra Junction.<br/>
            Our Responsibility Ceases as soon as goods leaves our Premises.<br/>
            Goods once sold will not taken back.<br/>
            Delivery Ex-Premises.
          </div>
        </div>
      </div>
    </div>
  );

    



    

    

    



    

    

