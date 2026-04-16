import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { DeliverySettings } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { Truck, MapPin, Phone, CreditCard, Loader2 } from 'lucide-react';

export default function Checkout() {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [distance, setDistance] = useState(1); // Mock distance for fee calculation
  const [settings, setSettings] = useState<DeliverySettings>({ baseFee: 50, freeDeliveryThreshold: 500 });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const snap = await getDocs(collection(db, 'settings'));
      if (!snap.empty) {
        setSettings(snap.docs[0].data() as DeliverySettings);
      }
    };
    fetchSettings();
  }, []);

  const deliveryFee = total >= settings.freeDeliveryThreshold ? 0 : settings.baseFee * distance;
  const finalTotal = total + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    try {
      const orderData = {
        userId: user.uid,
        status: 'pending',
        totalAmount: finalTotal,
        deliveryFee,
        address,
        phone,
        createdAt: serverTimestamp(),
        items: items.map(i => ({
          menuItemId: i.menuItemId,
          name: i.name,
          price: i.price,
          quantity: i.quantity
        }))
      };
      
      const docRef = await addDoc(collection(db, 'orders'), orderData);
      clearCart();
      navigate(`/track?id=${docRef.id}`);
    } catch (error) {
      console.error("Error placing order:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container px-4 md:px-8 py-16 bg-cream min-h-screen">
      <header className="mb-12 border-b-2 border-primary-red pb-8">
        <h1 className="text-5xl font-serif italic text-primary-red">Finalize Your Order</h1>
        <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground mt-2">Balanga Branch | Secure Checkout</p>
      </header>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <Card className="rounded-none border-2 border-border-custom bg-white overflow-hidden shadow-sm">
            <CardHeader className="bg-soft-gray border-b-2 border-border-custom px-8 py-4">
              <CardTitle className="text-xs uppercase tracking-[3px] font-bold text-ink flex items-center gap-3">
                <MapPin className="h-4 w-4 text-primary-red" />
                Delivery Logistics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-3">
                <Label htmlFor="address" className="text-[10px] uppercase tracking-widest font-bold opacity-70">Delivery Address</Label>
                <Input 
                  id="address" 
                  placeholder="Street, Barangay, City" 
                  required 
                  className="rounded-none border-2 border-border-custom h-14 bg-cream font-medium focus-visible:ring-primary-red"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="phone" className="text-[10px] uppercase tracking-widest font-bold opacity-70">Phone Number</Label>
                  <Input 
                    id="phone" 
                    placeholder="09123456789" 
                    required 
                    className="rounded-none border-2 border-border-custom h-14 bg-cream font-medium focus-visible:ring-primary-red"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="distance" className="text-[10px] uppercase tracking-widest font-bold opacity-70">Estimated Distance (km)</Label>
                  <Input 
                    id="distance" 
                    type="number" 
                    min="1" 
                    max="20"
                    className="rounded-none border-2 border-border-custom h-14 bg-cream font-bold focus-visible:ring-primary-red text-center"
                    value={distance}
                    onChange={(e) => setDistance(Number(e.target.value))}
                  />
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold italic">
                    * Delivery fee: ₱{settings.baseFee}/km
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border-2 border-border-custom bg-white overflow-hidden shadow-sm">
            <CardHeader className="bg-soft-gray border-b-2 border-border-custom px-8 py-4">
              <CardTitle className="text-xs uppercase tracking-[3px] font-bold text-ink flex items-center gap-3">
                <CreditCard className="h-4 w-4 text-primary-red" />
                Payment Protocol
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="flex items-center gap-6 p-8 rounded-none border-2 border-primary-red bg-cream relative overflow-hidden">
                <div className="absolute top-0 right-0 h-16 w-16 bg-primary-red rotate-45 translate-x-8 -translate-y-8" />
                <div className="h-16 w-16 rounded-none bg-primary-red flex items-center justify-center text-white border-2 border-gold shrink-0">
                  <Truck className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-xl font-serif italic text-primary-red">Cash on Delivery</p>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mt-1">Pay ₱{finalTotal} upon arrival of your order.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="rounded-none border-2 border-border-custom bg-white shadow-xl sticky top-24">
            <CardHeader className="bg-ink text-white p-8 border-b-4 border-gold">
              <CardTitle className="text-xs uppercase tracking-[3px] font-bold">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.menuItemId} className="flex justify-between items-center text-sm">
                    <span className="font-serif italic text-lg text-ink">{item.quantity}x {item.name}</span>
                    <span className="font-sans font-black text-primary-red">₱{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <Separator className="bg-border-custom" />
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₱{total}</span>
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? <span className="text-green-600 font-black">FREE</span> : `₱${deliveryFee}`}</span>
                </div>
              </div>
              <Separator className="bg-border-custom" />
              <div className="flex justify-between items-center pt-2">
                <span className="text-xs uppercase tracking-[3px] font-bold text-ink">Total</span>
                <span className="text-4xl font-sans font-black text-primary-red">₱{finalTotal}</span>
              </div>
              
              <Button 
                type="submit"
                className="w-full bg-primary-red hover:bg-dark-red text-white rounded-none h-16 text-xs font-bold uppercase tracking-[3px] mt-6 border-b-4 border-dark-red"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Confirm Order'
                )}
              </Button>
              <p className="text-[9px] text-muted-foreground text-center uppercase tracking-widest leading-relaxed mt-4">
                * By confirming, you agree to our terms of service and delivery protocols.
              </p>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
