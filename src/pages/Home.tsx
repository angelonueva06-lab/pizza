import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Pizza, Truck, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col gap-24 pb-24 bg-cream">
      {/* Hero Section */}
      <section className="relative h-[700px] flex items-center overflow-hidden border-b-4 border-gold">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop" 
            alt="Delicious Pizza" 
            className="w-full h-full object-cover brightness-[0.4]"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="container relative z-10 px-4 md:px-8 text-white space-y-8">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-6xl md:text-8xl font-serif italic leading-[0.9] tracking-tight">
              The King of <br />
              <span className="text-gold not-italic font-sans font-black uppercase tracking-tighter">PIZZA</span>
            </h1>
          </motion.div>
          <motion.p 
            className="text-lg md:text-xl max-w-xl text-soft-gray font-medium leading-relaxed"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Experience the authentic taste of freshly baked pizzas with premium ingredients. 
            Balanga's finest, delivered hot to your doorstep.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-wrap gap-6"
          >
            <Link to="/menu">
              <Button size="lg" className="bg-primary-red hover:bg-dark-red text-white text-sm h-16 px-10 rounded-none uppercase tracking-[3px] font-bold border-b-4 border-dark-red">
                Order Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/track">
              <Button size="lg" variant="outline" className="bg-transparent border-2 border-white hover:bg-white hover:text-primary-red text-sm h-16 px-10 rounded-none uppercase tracking-[3px] font-bold transition-all">
                Track Order
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-0 border-2 border-border-custom bg-white">
          {[
            { icon: Pizza, title: "Premium Quality", desc: "Hand-picked fresh ingredients" },
            { icon: Truck, title: "Fast Delivery", desc: "Hot and fresh in 30 mins" },
            { icon: Clock, title: "Open Late", desc: "Satisfy your midnight cravings" },
            { icon: ShieldCheck, title: "Secure Payment", desc: "Cash on delivery available" }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              className={`p-10 flex flex-col items-center text-center gap-6 ${i !== 3 ? 'md:border-r-2 border-border-custom' : ''} border-b-2 md:border-b-0 border-border-custom`}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="h-16 w-16 rounded-full bg-soft-gray flex items-center justify-center text-primary-red border-2 border-border-custom">
                <feature.icon className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif italic text-xl text-ink">{feature.title}</h3>
                <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="container px-4 md:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-primary-red pb-6">
          <div className="space-y-2">
            <h2 className="text-4xl font-serif italic text-primary-red">Popular Categories</h2>
            <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground">Explore our wide variety of delicious options</p>
          </div>
          <Link to="/menu" className="text-primary-red font-bold text-xs uppercase tracking-widest hover:text-gold flex items-center gap-2 transition-colors">
            View All Menu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { name: "Signature Pizzas", img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop", count: 12 },
            { name: "Sides & Appetizers", img: "https://images.unsplash.com/photo-1541529086526-db283c563270?q=80&w=2070&auto=format&fit=crop", count: 8 },
            { name: "Drinks & Desserts", img: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?q=80&w=2157&auto=format&fit=crop", count: 6 }
          ].map((cat, i) => (
            <motion.div 
              key={i}
              className="group relative h-[450px] overflow-hidden cursor-pointer border-2 border-border-custom"
              whileHover={{ scale: 0.98 }}
              transition={{ duration: 0.4 }}
            >
              <img 
                src={cat.img} 
                alt={cat.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-ink/40 group-hover:bg-ink/20 transition-colors duration-500" />
              <div className="absolute inset-0 border-[15px] border-white/10 group-hover:border-white/20 transition-all duration-500" />
              <div className="absolute bottom-10 left-10 text-white space-y-2">
                <h3 className="text-3xl font-serif italic">{cat.name}</h3>
                <div className="h-1 w-12 bg-gold transition-all duration-500 group-hover:w-24" />
                <p className="text-[10px] uppercase tracking-[3px] font-bold opacity-80">{cat.count} Items</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="container px-4 md:px-8">
        <div className="bg-ink p-12 md:p-24 flex flex-col md:flex-row items-center gap-12 text-white overflow-hidden relative border-4 border-gold">
          <div className="absolute top-0 left-0 w-full h-2 bg-primary-red" />
          <div className="space-y-8 relative z-10 flex-1">
            <h2 className="text-5xl md:text-6xl font-serif italic leading-tight">
              Get Free Delivery <br />
              <span className="text-gold not-italic font-sans font-black uppercase">On Orders Over ₱500!</span>
            </h2>
            <p className="text-soft-gray text-sm uppercase tracking-widest font-medium max-w-md leading-relaxed">
              Limited time offer for Balanga residents. Order your favorite pizza now and save on delivery fees.
            </p>
            <Link to="/menu">
              <Button size="lg" className="bg-primary-red hover:bg-dark-red text-white font-bold uppercase tracking-[3px] px-10 h-16 rounded-none border-b-4 border-dark-red">
                Claim Offer
              </Button>
            </Link>
          </div>
          <div className="flex-1 relative h-80 w-full md:h-auto">
            <motion.img 
              src="https://images.unsplash.com/photo-1593504049359-74330189a345?q=80&w=1854&auto=format&fit=crop" 
              alt="Promo Pizza" 
              className="absolute -right-10 -bottom-10 w-[500px] h-[500px] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] rotate-12"
              animate={{ rotate: [12, 15, 12], y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
