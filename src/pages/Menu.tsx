import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { MenuItem, Category } from '../types';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Search, Filter, Plus, ShoppingCart, Pizza } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Menu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const catSnap = await getDocs(collection(db, 'categories'));
        const cats = catSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
        setCategories(cats);

        const itemSnap = await getDocs(collection(db, 'menuItems'));
        const menuItems = itemSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem));
        setItems(menuItems);
      } catch (error) {
        console.error("Error fetching menu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                         item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="container flex h-[60vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-red border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container px-4 md:px-8 py-16 space-y-12 bg-cream min-h-screen">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b-2 border-primary-red pb-8">
        <div className="space-y-2">
          <h1 className="text-5xl font-serif italic text-primary-red">Our Menu</h1>
          <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground">Freshly baked with love in Balanga</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search for pizza..." 
              className="pl-12 h-12 rounded-none border-2 border-border-custom bg-white focus-visible:ring-primary-red"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button 
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          onClick={() => setSelectedCategory('all')}
          className={`rounded-none uppercase tracking-widest font-bold text-[10px] h-10 px-6 transition-all ${
            selectedCategory === 'all' 
              ? 'bg-primary-red text-white border-primary-red' 
              : 'bg-white text-ink border-border-custom hover:border-primary-red hover:text-primary-red'
          }`}
        >
          All Items
        </Button>
        {categories.map(cat => (
          <Button 
            key={cat.id}
            variant={selectedCategory === cat.id ? 'default' : 'outline'}
            onClick={() => setSelectedCategory(cat.id)}
            className={`rounded-none uppercase tracking-widest font-bold text-[10px] h-10 px-6 transition-all ${
              selectedCategory === cat.id 
                ? 'bg-primary-red text-white border-primary-red' 
                : 'bg-white text-ink border-border-custom hover:border-primary-red hover:text-primary-red'
            }`}
          >
            {cat.name}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="h-full flex flex-col overflow-hidden group rounded-none border-2 border-border-custom bg-white hover:border-primary-red transition-all duration-300">
                <div className="relative h-56 overflow-hidden border-b-2 border-border-custom group-hover:border-primary-red transition-colors">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  {!item.isAvailable && (
                    <div className="absolute inset-0 bg-ink/80 backdrop-blur-[2px] flex items-center justify-center">
                      <span className="text-white font-serif italic text-xl tracking-widest">Sold Out</span>
                    </div>
                  )}
                  {item.inventoryCount < 10 && item.isAvailable && (
                    <Badge className="absolute top-4 right-4 bg-gold text-ink rounded-none border-none font-bold text-[10px] uppercase tracking-widest">
                      Only {item.inventoryCount} Left
                    </Badge>
                  )}
                </div>
                <CardHeader className="p-6 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <CardTitle className="text-xl font-serif italic text-ink group-hover:text-primary-red transition-colors">{item.name}</CardTitle>
                    <span className="text-lg font-sans font-black text-primary-red">₱{item.price}</span>
                  </div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground line-clamp-2 leading-relaxed">{item.description}</p>
                </CardHeader>
                <CardContent className="p-6 pt-0 flex-1">
                  {/* Content space if needed */}
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Button 
                    className="w-full bg-ink hover:bg-primary-red text-white rounded-none h-12 font-bold uppercase tracking-widest transition-all disabled:opacity-50 disabled:bg-soft-gray disabled:text-muted-foreground"
                    disabled={!item.isAvailable || item.inventoryCount === 0}
                    onClick={() => addToCart(item)}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Add to Cart
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-24 space-y-4 border-2 border-dashed border-border-custom">
          <Pizza className="h-16 w-16 mx-auto text-muted-foreground opacity-30" />
          <h3 className="text-xl font-serif italic text-muted-foreground">No items found matching your search.</h3>
          <Button variant="outline" className="rounded-none uppercase tracking-widest font-bold text-[10px]" onClick={() => { setSearch(''); setSelectedCategory('all'); }}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
