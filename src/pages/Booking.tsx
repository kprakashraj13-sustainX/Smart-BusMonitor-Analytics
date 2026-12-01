import React, { useState, useEffect } from "react";
import Papa from "papaparse";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2, MapPin, Bus as BusIcon, Clock, ArrowRight, CheckCircle2, Ticket, QrCode, Smartphone, CreditCard as CardIcon } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface ScheduleData { District: string; BusStand: string; BusName: string; From: string; To: string; BusNo: string; Time: string; }

type PaymentStep = 'selection' | 'method' | 'processing' | 'success';

export default function Booking() {
  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedStand, setSelectedStand] = useState("");
  const [selectedBus, setSelectedBus] = useState("");
  const [seats, setSeats] = useState<{ id: number, status: 'available'|'booked'|'selected' }[]>([]);
  
  // Payment States
  const [paymentStep, setPaymentStep] = useState<PaymentStep>('selection');
  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'card' | null>(null);
  
  // Card Input States
  const [ccNumber, setCcNumber] = useState("");
  const [ccName, setCcName] = useState("");
  const [ccExp, setCcExp] = useState("");
  const [ccCvv, setCcCvv] = useState("");
  const [ccProcessing, setCcProcessing] = useState(false);

  // QR Scanning States
  const [qrText, setQrText] = useState("Awaiting scan from mobile device...");

  useEffect(() => {
    fetch('/data/bus_schedule.csv').then(res => res.text()).then(csv => {
      Papa.parse<ScheduleData>(csv, { header: true, skipEmptyLines: true, complete: (res) => { setSchedules(res.data); setIsLoading(false); } });
    }).catch(err => { console.error(err); toast.error("Failed to load schedules."); setIsLoading(false); });
  }, []);

  const districts = Array.from(new Set(schedules.map(s => s.District).filter(Boolean))).sort();
  const availableStands = Array.from(new Set(schedules.filter(s => s.District === selectedDistrict).map(s => s.BusStand))).sort();
  const availableBuses = schedules.filter(s => s.District === selectedDistrict && s.BusStand === selectedStand);
  const activeBusInfo = availableBuses.find(b => b.BusNo === selectedBus);
  
  const selectedSeatsCount = seats.filter(s => s.status === 'selected').length;
  const totalPrice = selectedSeatsCount * 450;

  useEffect(() => {
    if (selectedBus) {
      setSeats(Array.from({ length: 40 }, (_, i) => ({ id: i + 1, status: (Math.random() > 0.7 ? 'booked' : 'available') })));
      setPaymentStep('selection'); setPaymentMethod(null);
    }
  }, [selectedBus]);

  const handleSeatClick = (id: number) => {
    setSeats(prev => prev.map(s => {
      if (s.id === id && s.status !== 'booked') return { ...s, status: s.status === 'selected' ? 'available' : 'selected' };
      return s;
    }));
  };

  const startPayment = (method: 'qr' | 'card') => {
    setPaymentMethod(method);
    setPaymentStep('processing');
    
    if (method === 'qr') {
      setTimeout(() => setQrText("QR Data Received. Waiting for PIN..."), 3000);
      setTimeout(() => { setQrText("Bank Node Verified."); toast.success("UPI PIN Securely Verified."); }, 5000);
      setTimeout(() => { setPaymentStep('success'); }, 7000);
    }
  };

  const processCardPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (ccNumber.replace(/\s/g,'').length < 16) { toast.error("Invalid Card Number"); return; }
    if (ccCvv.length < 3) { toast.error("Invalid CVV"); return; }
    if (!ccExp.includes('/')) { toast.error("Invalid Expiry"); return; }
    
    setCcProcessing(true);
    setTimeout(() => toast("Authorizing with Bank..."), 1000);
    setTimeout(() => toast.success("3D Secure Authentication Passed"), 2500);
    setTimeout(() => { setCcProcessing(false); setPaymentStep('success'); }, 4000);
  };

  const resetBooking = () => {
    setSelectedDistrict(""); setSelectedStand(""); setSelectedBus("");
    setSeats([]); setPaymentStep('selection'); setPaymentMethod(null);
    setCcNumber(""); setCcName(""); setCcExp(""); setCcCvv("");
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-[80vh] space-y-4">
      <Loader2 className="w-12 h-12 text-primary animate-spin" />
      <h2 className="text-xl font-display font-bold">GATHERING MATRIX...</h2>
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 pb-6 border-b border-border/40">
        <div className="p-4 rounded-xl bg-primary/10 text-primary"><Ticket className="w-8 h-8" /></div>
        <div><h1 className="text-3xl font-extrabold text-foreground">Hyper-Route Booking</h1><p className="text-muted-foreground">Acquire real-time transit passes across the grid.</p></div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* Step 1: Selection */}
        {paymentStep === 'selection' && (
          <motion.div key="selection" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="col-span-1 lg:col-span-4 space-y-6">
              <Card className="bento-card bg-card/60">
                <CardHeader><CardTitle className="text-xl flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Selection</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <Select value={selectedDistrict} onValueChange={(v) => { setSelectedDistrict(v); setSelectedStand(""); setSelectedBus(""); }}><SelectTrigger><SelectValue placeholder="District" /></SelectTrigger><SelectContent>{districts.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>
                  {selectedDistrict && <Select value={selectedStand} onValueChange={(v) => { setSelectedStand(v); setSelectedBus(""); }}><SelectTrigger><SelectValue placeholder="Terminal" /></SelectTrigger><SelectContent>{availableStands.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>}
                  {selectedStand && <Select value={selectedBus} onValueChange={setSelectedBus}><SelectTrigger><SelectValue placeholder="Bus Unit" /></SelectTrigger><SelectContent>{availableBuses.map(b => <SelectItem key={b.BusNo} value={b.BusNo}>{b.BusName} - {b.To}</SelectItem>)}</SelectContent></Select>}
                </CardContent>
              </Card>

              {activeBusInfo && (
                <Card className="bento-card bg-card/60">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-primary uppercase">Active Details</CardTitle></CardHeader>
                  <CardContent className="space-y-2 font-medium">
                    <h3 className="font-bold text-lg">{activeBusInfo.BusName}</h3>
                    <div className="flex justify-between text-sm border-b border-border/40 pb-2"><span className="text-muted-foreground">License:</span> <span className="font-mono">{activeBusInfo.BusNo}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Time:</span> <span className="flex items-center text-primary"><Clock className="w-3 h-3 mr-1" /> {activeBusInfo.Time}</span></div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="col-span-1 lg:col-span-8">
              {selectedBus ? (
                <Card className="bento-card min-h-[500px] flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-center font-display tracking-widest text-2xl">PAYLOAD SLOTS</CardTitle>
                    <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-border/40 text-xs font-mono">
                      <div className="flex items-center gap-2"><div className="w-4 h-4 bg-muted rounded-sm" /> AVAILABLE</div>
                      <div className="flex items-center gap-2"><div className="w-4 h-4 bg-primary rounded-sm shadow-md" /> SELECTED</div>
                      <div className="flex items-center gap-2"><div className="w-4 h-4 bg-rose-500/50 rounded-sm" /> BOOKED</div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 flex items-center justify-center p-8">
                    <div className="grid grid-cols-4 md:grid-cols-5 gap-y-4 gap-x-6 p-6 rounded-3xl bg-muted/30 shadow-inner">
                      {seats.map((seat, index) => {
                        const isAisle = index % 4 === 1;
                        return (
                          <React.Fragment key={seat.id}>
                            <button onClick={() => handleSeatClick(seat.id)} disabled={seat.status === 'booked'}
                              className={`w-10 h-12 md:w-12 md:h-14 rounded-t-xl rounded-b-sm transition-all border
                                ${seat.status === 'available' ? 'bg-card hover:-translate-y-1 hover:shadow-md' : ''}
                                ${seat.status === 'selected' ? 'bg-primary border-transparent text-primary-foreground -translate-y-1 shadow-lg shadow-primary/30' : ''}
                                ${seat.status === 'booked' ? 'bg-rose-500/10 border-rose-500/20 cursor-not-allowed opacity-50' : ''}`}
                            >
                              <span className="text-[10px] font-bold absolute bottom-1 left-0 right-0 text-center uppercase">{seat.id}</span>
                            </button>
                            {isAisle && <div className="w-2 md:w-8" />}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </CardContent>
                  <CardFooter className="justify-between bg-muted/20 p-6 rounded-b-[inherit]">
                    <div className="text-xl">Total: <strong className="text-primary font-bold">₹{totalPrice}</strong></div>
                    <Button size="lg" disabled={selectedSeatsCount === 0} onClick={() => setPaymentStep('method')} className="font-bold tracking-wider rounded-xl">
                      PROCEED TO PAYMENT <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </CardFooter>
                </Card>
              ) : (
                <div className="h-full min-h-[500px] bento-card flex items-center justify-center flex-col text-muted-foreground p-8 text-center">
                  <div className="w-24 h-24 rounded-full bg-muted/50 flex flex-col items-center justify-center mb-6"><BusIcon className="w-10 h-10 opacity-50" /></div>
                  <p className="text-xl font-medium">Awaiting Selection</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Step 2: Payment Gateway Selection */}
        {paymentStep === 'method' && (
          <motion.div key="method" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="max-w-3xl mx-auto py-12">
            <Card className="bento-card text-center p-8 space-y-8">
              <div>
                <CardTitle className="text-3xl font-display mb-2">Secure Gateway</CardTitle>
                <CardDescription className="text-lg">Amount to Pay: <strong className="text-primary text-xl font-mono">₹{totalPrice}</strong></CardDescription>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button onClick={() => startPayment('qr')} className="group flex flex-col items-center p-8 rounded-2xl bg-card border border-border/50 hover:border-primary hover:shadow-xl transition-all">
                  <QrCode className="w-16 h-16 text-foreground group-hover:scale-110 transition-transform mb-4" />
                  <h3 className="text-2xl font-bold">UPI / QR Scan</h3>
                  <p className="text-sm text-muted-foreground mt-2">GPay, PhonePe, Paytm</p>
                </button>
                <button onClick={() => startPayment('card')} className="group flex flex-col items-center p-8 rounded-2xl bg-card border border-border/50 hover:border-primary hover:shadow-xl transition-all">
                  <CardIcon className="w-16 h-16 text-foreground group-hover:scale-110 transition-transform mb-4" />
                  <h3 className="text-2xl font-bold">Credit/Debit Card</h3>
                  <p className="text-sm text-muted-foreground mt-2">Visa, Mastercard, RuPay</p>
                </button>
              </div>
              <Button variant="ghost" onClick={() => setPaymentStep('selection')}>Cancel & Go Back</Button>
            </Card>
          </motion.div>
        )}

        {/* Step 3: Payment Processing */}
        {paymentStep === 'processing' && (
          <motion.div key="processing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center items-center py-12">
            
            {paymentMethod === 'qr' ? (
              <Card className="bento-card max-w-sm w-full text-center relative overflow-hidden">
                <CardContent className="pt-12 pb-10 flex flex-col items-center">
                  <div className="p-4 bg-white rounded-2xl mb-8 relative shadow-lg">
                    <QrCode className="w-48 h-48 text-black" strokeWidth={1.5} />
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-green-500/50 shadow-[0_0_15px_rgba(0,255,0,0.8)] -translate-y-1/2 animate-[scan_2s_ease-in-out_infinite]" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Scan to Pay ₹{totalPrice}</h3>
                  <Loader2 className="w-6 h-6 text-muted-foreground animate-spin my-4" />
                  <p className="text-primary font-mono text-sm animate-pulse">{qrText}</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="bento-card max-w-md w-full relative overflow-hidden text-left p-2">
                <CardHeader><CardTitle className="flex items-center gap-2"><CardIcon /> Enter Card Details</CardTitle><CardDescription>Secure 256-bit encryption gateway.</CardDescription></CardHeader>
                <CardContent>
                  <form onSubmit={processCardPayment} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground">CARD NUMBER</label>
                      <input type="text" maxLength={19} placeholder="0000 0000 0000 0000" required
                        value={ccNumber.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim()} 
                        onChange={e => setCcNumber(e.target.value)} 
                        className="w-full bg-background border border-border/60 rounded-lg p-3 text-sm font-mono focus:ring-2 focus:ring-primary outline-none transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground">CARDHOLDER NAME</label>
                      <input type="text" placeholder="John Doe" required value={ccName} onChange={e => setCcName(e.target.value)} className="w-full bg-background border border-border/60 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground">VALID THRU</label>
                        <input type="text" placeholder="MM/YY" maxLength={5} required value={ccExp} onChange={e => {
                          const val = e.target.value.replace(/\D/g, ''); 
                          setCcExp(val.length >= 2 ? val.slice(0,2) + '/' + val.slice(2,4) : val);
                        }} className="w-full bg-background border border-border/60 rounded-lg p-3 text-sm font-mono focus:ring-2 focus:ring-primary outline-none transition-all" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground">CVV/CVC</label>
                        <input type="password" placeholder="•••" maxLength={4} required value={ccCvv} onChange={e => setCcCvv(e.target.value.replace(/\D/g, ''))} className="w-full bg-background border border-border/60 rounded-lg p-3 text-sm font-mono focus:ring-2 focus:ring-primary outline-none transition-all" />
                      </div>
                    </div>
                    <Button type="submit" disabled={ccProcessing} className="w-full mt-6 py-6 font-bold text-lg">
                      {ccProcessing ? <Loader2 className="animate-spin w-5 h-5 mx-auto" /> : `Pay ₹${totalPrice}`}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
            
          </motion.div>
        )}

        {/* Step 4: Success */}
        {paymentStep === 'success' && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center items-center py-20">
            <Card className="bento-card max-w-md w-full text-center border-t-4 border-t-green-500 overflow-hidden relative">
              <CardContent className="pt-10 pb-10 flex flex-col items-center">
                <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-500" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Transfer Complete</h2>
                <p className="text-muted-foreground mb-8">
                  Your payload slots aboard <strong>{activeBusInfo?.BusName}</strong> have been secured.
                </p>
                <div className="w-full border-t border-border/40 pt-6 mb-6">
                  <p className="font-mono text-sm text-muted-foreground">Transaction ID: <strong className="text-foreground">TXN{Date.now().toString().slice(-8)}</strong></p>
                </div>
                <Button onClick={resetBooking} className="font-bold">Establish New Route</Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
