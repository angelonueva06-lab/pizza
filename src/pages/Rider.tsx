import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where, doc, updateDoc, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Order, OrderStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Truck, MapPin, Phone, CheckCircle2, Package, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function Rider() {
  const { isRider, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isRider && !localStorage.getItem('rider_mode')) {
      navigate('/login');
      return;
    }

    if (authLoading) return;

    // Riders see orders that are 'ready' (to pick up) or 'on the way' (already picked up by someone)
    const q = query(
      collection(db, 'orders'),
      where('status', 'in', ['ready', 'on the way'])
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const fetchedOrders = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      // Sort client-side to avoid composite index requirement
      fetchedOrders.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB.getTime() - dateA.getTime();
      });
      setOrders(fetchedOrders);
      setLoading(false);
    }, (error) => {
      console.error("Rider orders listener error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isRider, authLoading, navigate]);

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    const confirmMessage = status === 'delivered' 
      ? "Are you sure you want to mark this order as DELIVERED?" 
      : `Are you sure you want to update status to ${status}?`;
    
    if (!window.confirm(confirmMessage)) return;

    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
    } catch (error) {
      console.error("Error updating order status:", error);
    }
  };

  if (loading) return <div className="container py-20 text-center">Loading Rider Dashboard...</div>;

  const activeDeliveries = orders.filter(o => o.status === 'on the way');
  const availablePickups = orders.filter(o => o.status === 'ready');

  return (
    <div className="container px-4 md:px-8 py-16 space-y-12 bg-cream min-h-screen">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b-2 border-primary-red pb-8">
        <div className="space-y-2">
          <h1 className="text-5xl font-serif italic text-primary-red">Delivery Rider Portal</h1>
          <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground">Balanga Logistics | Real-time Dispatch</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white border-2 border-border-custom p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[8px] uppercase tracking-widest font-bold text-muted-foreground">Available</p>
              <p className="text-xl font-sans font-black text-ink">{availablePickups.length}</p>
            </div>
          </div>
          <div className="bg-white border-2 border-border-custom p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[8px] uppercase tracking-widest font-bold text-muted-foreground">In Transit</p>
              <p className="text-xl font-sans font-black text-ink">{activeDeliveries.length}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Available for Pickup */}
        <section className="space-y-6">
          <h2 className="text-xs uppercase tracking-[3px] font-bold text-ink flex items-center gap-3">
            <Package className="h-4 w-4 text-primary-red" />
            Ready for Pickup
          </h2>
          <div className="space-y-4">
            {availablePickups.length === 0 ? (
              <div className="p-12 text-center border-2 border-dashed border-border-custom bg-white/50 space-y-2">
                <Clock className="h-8 w-8 mx-auto text-muted-foreground opacity-20" />
                <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">No orders ready for pickup</p>
              </div>
            ) : (
              availablePickups.map(order => (
                <Card key={order.id} className="rounded-none border-2 border-border-custom bg-white hover:border-primary-red transition-all">
                  <CardContent className="p-6 space-y-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] font-mono font-bold text-muted-foreground">#{order.id.slice(-6).toUpperCase()}</p>
                        <p className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground">
                          {order.createdAt?.toDate ? format(order.createdAt.toDate(), 'h:mm a') : 'Just now'}
                        </p>
                      </div>
                      <Badge className="bg-green-500 rounded-none text-[8px] uppercase tracking-widest font-bold">Ready</Badge>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-4 w-4 text-primary-red shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-ink leading-tight">{order.address}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4 text-primary-red shrink-0" />
                        <p className="text-[10px] font-bold text-ink">Est. Delivery: 15-20 mins</p>
                      </div>
                      <div className="pt-2 border-t border-dashed border-border-custom">
                        <p className="text-[8px] uppercase tracking-widest font-bold text-muted-foreground">Order Total</p>
                        <p className="text-sm font-black text-primary-red">₱{(order.totalAmount + order.deliveryFee).toFixed(2)}</p>
                      </div>
                    </div>

                    <Button 
                      onClick={() => updateStatus(order.id, 'on the way')}
                      className="w-full bg-ink hover:bg-primary-red text-white rounded-none h-12 font-bold uppercase tracking-widest"
                    >
                      Pick Up Order
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Active Deliveries */}
        <section className="space-y-6">
          <h2 className="text-xs uppercase tracking-[3px] font-bold text-ink flex items-center gap-3">
            <Truck className="h-4 w-4 text-primary-red" />
            Your Active Deliveries
          </h2>
          <div className="space-y-4">
            {activeDeliveries.length === 0 ? (
              <div className="p-12 text-center border-2 border-dashed border-border-custom bg-white/50 space-y-2">
                <Truck className="h-8 w-8 mx-auto text-muted-foreground opacity-20" />
                <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">No active deliveries</p>
              </div>
            ) : (
              activeDeliveries.map(order => (
                <Card key={order.id} className="rounded-none border-2 border-primary-red bg-white shadow-[8px_8px_0px_0px_rgba(196,18,48,0.05)]">
                  <CardContent className="p-6 space-y-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] font-mono font-bold text-muted-foreground">#{order.id.slice(-6).toUpperCase()}</p>
                        <p className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground">
                          Picked up at {order.createdAt?.toDate ? format(new Date(), 'h:mm a') : 'Just now'}
                        </p>
                      </div>
                      <Badge className="bg-purple-500 rounded-none text-[8px] uppercase tracking-widest font-bold">In Transit</Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <MapPin className="h-4 w-4 text-primary-red shrink-0 mt-0.5" />
                          <p className="text-xs font-bold text-ink leading-tight">{order.address}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Phone className="h-4 w-4 text-primary-red shrink-0" />
                          <p className="text-xs font-bold text-ink">{order.phone}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Clock className="h-4 w-4 text-primary-red shrink-0" />
                          <p className="text-[10px] font-bold text-ink">Est. Arrival: 10 mins</p>
                        </div>
                      </div>
                      <div className="bg-soft-gray p-4 space-y-2">
                        <p className="text-[8px] uppercase tracking-widest font-bold text-muted-foreground">Order Summary</p>
                        <div className="text-[10px] font-serif italic text-ink mb-2">
                          {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                        </div>
                        <p className="text-xs font-black text-primary-red pt-2 border-t border-white/50">
                          Total: ₱{(order.totalAmount + order.deliveryFee).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Button 
                        variant="outline"
                        onClick={() => updateStatus(order.id, 'ready')}
                        className="flex-1 border-2 border-border-custom hover:border-primary-red rounded-none h-12 font-bold uppercase tracking-widest text-[10px]"
                      >
                        Cancel Pickup
                      </Button>
                      <Button 
                        onClick={() => updateStatus(order.id, 'delivered')}
                        className="flex-[2] bg-primary-red hover:bg-dark-red text-white rounded-none h-12 font-bold uppercase tracking-widest text-[10px] gap-2"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark as Delivered
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
