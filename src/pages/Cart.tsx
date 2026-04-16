import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';

export default function Cart() {
  const { items, updateQuantity, removeFromCart, total, itemCount } = useCart();
  const navigate = useNavigate();

  if (itemCount === 0) {
    return (
      <div className="container px-4 py-24 text-center space-y-8 bg-cream min-h-[80vh]">
        <div className="h-32 w-32 bg-soft-gray rounded-none border-2 border-border-custom flex items-center justify-center mx-auto">
          <ShoppingBag className="h-16 w-16 text-primary-red opacity-20" />
        </div>
        <div className="space-y-2">
          <h1 className="text-5xl font-serif italic text-primary-red">Your cart is empty</h1>
          <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground max-w-md mx-auto">
            Looks like you haven't added any delicious pizzas to your cart yet.
          </p>
        </div>
        <Link to="/menu">
          <Button className="bg-primary-red hover:bg-dark-red text-white rounded-none h-14 px-12 font-bold uppercase tracking-widest border-b-4 border-dark-red">
            Go to Menu
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container px-4 md:px-8 py-16 bg-cream min-h-screen">
      <header className="mb-12 border-b-2 border-primary-red pb-8">
        <h1 className="text-5xl font-serif italic text-primary-red">Your Selection</h1>
        <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground mt-2">Balanga Branch | Order Review</p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <motion.div 
              key={item.menuItemId}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Card className="rounded-none border-2 border-border-custom bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6 flex items-center gap-8">
                  <div className="flex-1">
                    <h3 className="font-serif italic text-2xl text-ink">{item.name}</h3>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mt-1">₱{item.price} per unit</p>
                  </div>
                  
                  <div className="flex items-center gap-4 bg-soft-gray border-2 border-border-custom px-4 py-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 rounded-none hover:bg-white text-ink"
                      onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="font-sans font-black text-ink min-w-[20px] text-center">{item.quantity}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 rounded-none hover:bg-white text-ink"
                      onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="text-right min-w-[100px]">
                    <p className="text-2xl font-sans font-black text-primary-red">₱{item.price * item.quantity}</p>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground hover:text-primary-red rounded-none"
                    onClick={() => removeFromCart(item.menuItemId)}
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
        
        <div className="space-y-8">
          <Card className="rounded-none border-2 border-border-custom bg-white shadow-xl sticky top-24">
            <CardHeader className="bg-ink text-white p-8 border-b-4 border-gold">
              <CardTitle className="text-xs uppercase tracking-[3px] font-bold">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>₱{total}</span>
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-muted-foreground italic">
                  <span>Delivery Fee</span>
                  <span className="text-primary-red">Calculated next</span>
                </div>
              </div>
              <Separator className="bg-border-custom" />
              <div className="flex justify-between items-center pt-2">
                <span className="text-xs uppercase tracking-[3px] font-bold text-ink">Total</span>
                <span className="text-4xl font-sans font-black text-primary-red">₱{total}</span>
              </div>
              
              <Button 
                className="w-full bg-primary-red hover:bg-dark-red text-white rounded-none h-16 text-xs font-bold uppercase tracking-[3px] mt-6 border-b-4 border-dark-red"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
                <ArrowRight className="ml-3 h-5 w-5" />
              </Button>
              
              <p className="text-[9px] text-muted-foreground text-center uppercase tracking-widest leading-relaxed mt-4">
                * By proceeding, you agree to our terms of service and delivery protocols.
              </p>
            </CardContent>
          </Card>
          
          <div className="bg-soft-gray p-6 border-l-4 border-gold flex gap-4">
            <div className="h-12 w-12 rounded-none bg-white border-2 border-border-custom flex items-center justify-center text-primary-red shrink-0">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-ink">Cash on Delivery</p>
              <p className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground mt-1 leading-relaxed">Pay only when your pizza arrives at your door.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
