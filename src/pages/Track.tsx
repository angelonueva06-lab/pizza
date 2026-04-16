import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { collection, query, where, onSnapshot, orderBy, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Order, OrderStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Separator } from '../components/ui/separator';
import { ScrollArea } from '../components/ui/scroll-area';
import { Pizza, Clock, CheckCircle2, Truck, Package, MapPin, Phone, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

const STATUS_STEPS: { status: OrderStatus; label: string; icon: any }[] = [
  { status: 'pending', label: 'Order Placed', icon: Clock },
  { status: 'preparing', label: 'Preparing', icon: Pizza },
  { status: 'ready', label: 'Ready to Deliver', icon: Package },
  { status: 'on the way', label: 'On the Way', icon: Truck },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export default function Track() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('id');
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid)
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
      
      if (orderId) {
        const found = fetchedOrders.find(o => o.id === orderId);
        if (found) setSelectedOrder(found);
      } else if (fetchedOrders.length > 0 && !selectedOrder) {
        setSelectedOrder(fetchedOrders[0]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, orderId]);

  const getStatusIndex = (status: OrderStatus) => {
    return STATUS_STEPS.findIndex(s => s.status === status);
  };

  if (loading) return <div className="container py-20 text-center">Loading Orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="container px-4 py-24 text-center space-y-8 bg-cream min-h-[80vh]">
        <div className="h-32 w-32 bg-soft-gray rounded-none border-2 border-border-custom flex items-center justify-center mx-auto">
          <Truck className="h-16 w-16 text-primary-red opacity-20" />
        </div>
        <div className="space-y-2">
          <h1 className="text-5xl font-serif italic text-primary-red">No orders found</h1>
          <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground max-w-md mx-auto">
            You haven't placed any orders yet. Once you do, you can track them here!
          </p>
        </div>
        <Link to="/menu">
          <Button className="bg-primary-red hover:bg-dark-red text-white rounded-none h-14 px-12 font-bold uppercase tracking-widest border-b-4 border-dark-red">
            Order Now
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container px-4 md:px-8 py-16 bg-cream min-h-screen">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Order List */}
        <div className="w-full lg:w-96 space-y-6">
          <h2 className="text-xs uppercase tracking-[3px] font-bold text-ink border-l-4 border-gold pl-4">Order History</h2>
          <ScrollArea className="h-[calc(100vh-300px)] pr-4">
            <div className="space-y-4">
              {orders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={`w-full text-left p-6 rounded-none border-2 transition-all ${
                    selectedOrder?.id === order.id 
                      ? 'bg-white border-primary-red shadow-[4px_4px_0px_0px_rgba(196,18,48,0.1)]' 
                      : 'bg-white border-border-custom hover:border-primary-red/50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-mono font-bold text-muted-foreground">#{order.id.slice(-6).toUpperCase()}</span>
                    <Badge className={`rounded-none border-none px-3 py-1 text-[8px] uppercase tracking-widest font-bold text-white ${
                      order.status === 'delivered' ? 'bg-green-500' : 'bg-primary-red'
                    }`}>
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-2xl font-sans font-black text-ink mb-1">₱{order.totalAmount}</p>
                  <p className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground">
                    {order.createdAt?.toDate ? format(order.createdAt.toDate(), 'MMM d, h:mm a') : 'Just now'}
                  </p>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Order Details */}
        <div className="flex-1">
          {selectedOrder ? (
            <motion.div
              key={selectedOrder.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <Card className="rounded-none border-2 border-border-custom bg-white overflow-hidden shadow-xl">
                <CardHeader className="bg-ink text-white p-10 border-b-4 border-gold">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                      <p className="text-[10px] opacity-60 uppercase tracking-[3px] font-bold mb-2">Tracking Order</p>
                      <CardTitle className="text-5xl font-serif italic">#{selectedOrder.id.slice(-6).toUpperCase()}</CardTitle>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-[10px] opacity-60 uppercase tracking-[3px] font-bold mb-2">Total Amount</p>
                      <p className="text-5xl font-sans font-black text-gold">₱{selectedOrder.totalAmount}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-10 space-y-12">
                  {/* Status Timeline */}
                  <div className="relative flex justify-between items-start px-4">
                    <div className="absolute top-7 left-0 w-full h-0.5 bg-soft-gray z-0" />
                    {STATUS_STEPS.map((step, i) => {
                      const isActive = i <= getStatusIndex(selectedOrder.status);
                      const isCurrent = i === getStatusIndex(selectedOrder.status);
                      
                      return (
                        <div key={step.status} className="relative z-10 flex flex-col items-center gap-4">
                          <div className={`h-14 w-14 rounded-none flex items-center justify-center border-2 transition-all duration-500 ${
                            isActive 
                              ? 'bg-primary-red border-primary-red text-white' 
                              : 'bg-white border-border-custom text-muted-foreground'
                          } ${isCurrent ? 'ring-4 ring-primary-red/20 scale-110' : ''}`}>
                            <step.icon className="h-6 w-6" />
                          </div>
                          <span className={`text-[9px] font-bold uppercase tracking-widest text-center max-w-[80px] leading-tight ${
                            isActive ? 'text-primary-red' : 'text-muted-foreground'
                          }`}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t-2 border-soft-gray">
                    <div className="space-y-8">
                      <div className="space-y-4">
                        <h3 className="text-xs uppercase tracking-[3px] font-bold text-ink flex items-center gap-3">
                          <MapPin className="h-4 w-4 text-primary-red" />
                          Delivery Address
                        </h3>
                        <p className="text-sm text-ink font-medium bg-soft-gray p-6 border-l-4 border-gold">
                          {selectedOrder.address}
                        </p>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xs uppercase tracking-[3px] font-bold text-ink flex items-center gap-3">
                          <Phone className="h-4 w-4 text-primary-red" />
                          Contact Number
                        </h3>
                        <p className="text-sm text-ink font-medium bg-soft-gray p-6 border-l-4 border-gold">
                          {selectedOrder.phone}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h3 className="text-xs uppercase tracking-[3px] font-bold text-ink">Order Summary</h3>
                      <div className="space-y-3">
                        {selectedOrder.items.map((item, i) => (
                          <div key={i} className="flex justify-between items-center text-sm p-4 bg-cream border border-border-custom">
                            <span className="font-serif italic text-lg">{item.quantity}x {item.name}</span>
                            <span className="font-sans font-black text-primary-red">₱{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-2 pt-4">
                        <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                          <span>Delivery Fee</span>
                          <span>₱{selectedOrder.deliveryFee}</span>
                        </div>
                        <Separator className="bg-border-custom" />
                        <div className="flex justify-between items-center pt-2">
                          <span className="text-xs uppercase tracking-[3px] font-bold text-ink">Total</span>
                          <span className="text-3xl font-sans font-black text-primary-red">₱{selectedOrder.totalAmount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex justify-center">
                <Link to="/menu">
                  <Button variant="ghost" className="rounded-none hover:bg-soft-gray text-[10px] uppercase tracking-widest font-bold gap-3">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Menu
                  </Button>
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="h-[60vh] flex flex-col items-center justify-center text-muted-foreground space-y-4 border-2 border-dashed border-border-custom bg-white/50">
              <Pizza className="h-12 w-12 opacity-10" />
              <p className="text-[10px] uppercase tracking-[3px] font-bold italic">Select an order to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
