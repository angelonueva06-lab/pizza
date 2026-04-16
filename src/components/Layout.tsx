import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu as MenuIcon, Pizza, LayoutDashboard, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from '@/components/ui/button';
import { auth } from '../firebase';
import { signOut, signInWithEmailAndPassword, signInAnonymously } from 'firebase/auth';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function Header() {
  const { user, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-primary-red bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/60">
      <div className="container flex h-20 items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="h-12 w-12 rounded-full bg-primary-red border-2 border-gold flex items-center justify-center text-white font-bold text-xl shadow-sm group-hover:scale-105 transition-transform">
            KP
          </div>
          <span className="font-serif italic text-2xl tracking-widest text-primary-red">KING'S PIZZA</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-xs uppercase tracking-[2px] font-bold">
          <Link to="/menu" className="transition-colors hover:text-gold">Menu</Link>
          <Link to="/track" className="transition-colors hover:text-gold">Track Order</Link>
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-1 text-primary-red hover:text-gold transition-colors">
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-6">
          <Link to="/cart" className="relative p-2 transition-colors hover:text-gold text-ink">
            <ShoppingCart className="h-6 w-6" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-red text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-[10px] uppercase tracking-wider font-bold text-muted-foreground">{user.email}</span>
              <Button variant="ghost" size="icon" className="hover:bg-soft-gray" onClick={() => signOut(auth)}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <Link to="/login">
              <Button size="sm" className="bg-primary-red hover:bg-dark-red text-white uppercase tracking-wider font-bold rounded-none px-6">Login</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isRiderLoginOpen, setIsRiderLoginOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'kingadmin' && password === 'kingzza') {
      try {
        await signInAnonymously(auth);
        localStorage.setItem('admin_mode', 'true');
        localStorage.removeItem('rider_mode');
        setIsAdminLoginOpen(false);
        navigate('/admin');
      } catch (err) {
        console.error("Admin bypass auth error:", err);
        setError('Auth system error');
      }
    } else {
      setError('Invalid credentials');
    }
  };

  const handleRiderLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'kingrider' && password === 'kingzza') {
      try {
        await signInAnonymously(auth);
        localStorage.setItem('rider_mode', 'true');
        localStorage.removeItem('admin_mode');
        setIsRiderLoginOpen(false);
        navigate('/rider');
      } catch (err) {
        console.error("Rider bypass auth error:", err);
        setError('Auth system error');
      }
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <footer className="border-t border-border-custom bg-soft-gray py-16">
      <div className="container px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-6">
            <button 
              onClick={() => setIsAdminLoginOpen(true)}
              className="flex items-center gap-3 group"
            >
              <div className="h-10 w-10 rounded-full bg-primary-red border-2 border-gold flex items-center justify-center text-white font-bold text-sm">
                KP
              </div>
              <span className="font-serif italic text-xl tracking-widest text-primary-red">KING'S PIZZA</span>
            </button>
            <p className="text-xs text-muted-foreground leading-relaxed uppercase tracking-wider">
              The best pizza in Balanga. <br />Freshly baked, every time.
            </p>
          </div>
          <div>
            <h4 className="font-serif italic text-lg mb-6 text-ink">Quick Links</h4>
            <ul className="space-y-3 text-[10px] uppercase tracking-widest font-bold">
              <li><Link to="/menu" className="hover:text-gold transition-colors">Menu</Link></li>
              <li><Link to="/track" className="hover:text-gold transition-colors">Track Order</Link></li>
              <li><Link to="/cart" className="hover:text-gold transition-colors">Cart</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif italic text-lg mb-6 text-ink">Contact</h4>
            <ul className="space-y-3 text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
              <li>Balanga Branch, Bataan</li>
              <li>Phone: (047) 123-4567</li>
              <li>Email: info@kingspizza.com</li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif italic text-lg mb-6 text-ink">Hours</h4>
            <ul className="space-y-3 text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
              <li>Mon - Fri: 10:00 AM - 10:00 PM</li>
              <li>Sat - Sun: 09:00 AM - 11:00 PM</li>
              <li className="pt-4">
                <button 
                  onClick={() => setIsRiderLoginOpen(true)}
                  className="text-primary-red hover:text-gold transition-colors flex items-center gap-2"
                >
                  <Truck className="h-3 w-3" />
                  Rider Portal
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-16 pt-8 border-t border-border-custom text-center text-[10px] uppercase tracking-[3px] text-muted-foreground opacity-60">
          © {new Date().getFullYear()} King's Pizza - Integrated POS & Logistics
        </div>
      </div>

      <Dialog open={isAdminLoginOpen} onOpenChange={setIsAdminLoginOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-none border-2 border-primary-red bg-cream">
          <DialogHeader>
            <DialogTitle className="font-serif italic text-2xl text-primary-red">Admin Login</DialogTitle>
            <DialogDescription className="text-xs uppercase tracking-wider">
              Enter your admin credentials to access the dashboard.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdminLogin} className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label htmlFor="username" className="text-[10px] uppercase tracking-widest font-bold opacity-70">Username</Label>
              <Input 
                id="username" 
                value={username} 
                onChange={(e) => { setUsername(e.target.value); setError(''); }} 
                placeholder="Enter User name"
                className="rounded-none border-border-custom bg-cream h-12"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-[10px] uppercase tracking-widest font-bold opacity-70">Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password} 
                onChange={(e) => { setPassword(e.target.value); setError(''); }} 
                placeholder="••••••••"
                className="rounded-none border-border-custom bg-cream h-12"
              />
            </div>
            {error && <p className="text-[10px] text-primary-red font-bold uppercase tracking-wider">{error}</p>}
            <DialogFooter>
              <Button type="submit" className="bg-primary-red hover:bg-dark-red text-white w-full rounded-none h-12 font-bold uppercase tracking-widest">Login as Admin</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isRiderLoginOpen} onOpenChange={setIsRiderLoginOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-none border-2 border-primary-red bg-cream">
          <DialogHeader>
            <DialogTitle className="font-serif italic text-2xl text-primary-red">Rider Login</DialogTitle>
            <DialogDescription className="text-xs uppercase tracking-wider">
              Enter your rider credentials to access the delivery portal.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRiderLogin} className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label htmlFor="rider-username" className="text-[10px] uppercase tracking-widest font-bold opacity-70">Username</Label>
              <Input 
                id="rider-username" 
                value={username} 
                onChange={(e) => { setUsername(e.target.value); setError(''); }} 
                placeholder="Enter User name"
                className="rounded-none border-border-custom bg-cream h-12"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rider-password" className="text-[10px] uppercase tracking-widest font-bold opacity-70">Password</Label>
              <Input 
                id="rider-password" 
                type="password" 
                value={password} 
                onChange={(e) => { setPassword(e.target.value); setError(''); }} 
                placeholder="••••••••"
                className="rounded-none border-border-custom bg-cream h-12"
              />
            </div>
            {error && <p className="text-[10px] text-primary-red font-bold uppercase tracking-wider">{error}</p>}
            <DialogFooter>
              <Button type="submit" className="bg-primary-red hover:bg-dark-red text-white w-full rounded-none h-12 font-bold uppercase tracking-widest">Login as Rider</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </footer>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
