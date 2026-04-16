import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, doc, updateDoc, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Order, MenuItem, Category, DeliverySettings, OrderStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Pizza, 
  Settings, 
  TrendingUp, 
  Users, 
  AlertCircle,
  Database,
  CheckCircle2,
  Truck,
  Package,
  Clock,
  Plus,
  Trash2,
  Image as ImageIcon
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter,
  DialogTrigger
} from '../components/ui/dialog';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { format } from 'date-fns';
import { seedDatabase } from '../utils/seedData';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<DeliverySettings>({ baseFee: 50, freeDeliveryThreshold: 500 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAdmin && !localStorage.getItem('admin_mode')) {
      navigate('/login');
      return;
    }

    if (authLoading) return;

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      const fetchedOrders = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      // Sort client-side to avoid composite index requirement
      fetchedOrders.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB.getTime() - dateA.getTime();
      });
      setOrders(fetchedOrders);
    }, (error) => {
      console.error("Orders listener error:", error);
    });

    const unsubItems = onSnapshot(collection(db, 'menuItems'), (snap) => {
      setMenuItems(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
    }, (error) => {
      console.error("Menu items listener error:", error);
    });

    const fetchInitialData = async () => {
      try {
        const catSnap = await getDocs(collection(db, 'categories'));
        setCategories(catSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
        
        const settingsSnap = await getDocs(collection(db, 'settings'));
        if (!settingsSnap.empty) setSettings(settingsSnap.docs[0].data() as DeliverySettings);
      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
    };

    fetchInitialData();
    setLoading(false);

    return () => {
      unsubOrders();
      unsubItems();
    };
  }, [isAdmin, authLoading, navigate]);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    await updateDoc(doc(db, 'orders', orderId), { status });
  };

  const updateInventory = async (itemId: string, count: number) => {
    await updateDoc(doc(db, 'menuItems', itemId), { 
      inventoryCount: count,
      isAvailable: count > 0
    });
  };

  const updateSettings = async () => {
    const snap = await getDocs(collection(db, 'settings'));
    if (!snap.empty) {
      await updateDoc(doc(db, 'settings', snap.docs[0].id), { ...settings });
    }
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { addDoc } = await import('firebase/firestore');
      await addDoc(collection(db, 'menuItems'), {
        ...newItem,
        createdAt: new Date()
      });
      setIsAddDialogOpen(false);
      setNewItem({
        name: '',
        description: '',
        price: 0,
        category: categories[0]?.id || '',
        image: '',
        inventoryCount: 50,
        isAvailable: true
      });
    } catch (error) {
      console.error("Error adding product:", error);
    }
  };

  const deleteProduct = async (itemId: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      await deleteDoc(doc(db, 'menuItems', itemId));
    }
  };

  // Add Product Form State
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: 0,
    category: '',
    image: '',
    inventoryCount: 50,
    isAvailable: true
  });

  const stats = {
    totalRevenue: orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0),
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    onTheWay: orders.filter(o => o.status === 'on the way').length,
    lowStock: menuItems.filter(i => i.inventoryCount < 10).length
  };

  if (loading) return <div className="container py-20 text-center">Loading Dashboard...</div>;

  return (
    <div className="container px-4 md:px-8 py-16 space-y-12 bg-cream min-h-screen">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b-2 border-primary-red pb-8">
        <div className="space-y-2">
          <h1 className="text-5xl font-serif italic text-primary-red">Balanga Branch Dashboard</h1>
          <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground">Manager: kingadmin | Integrated POS & Logistics</p>
        </div>
        <div className="flex gap-4">
          <Button 
            variant="outline" 
            className="rounded-none border-2 border-border-custom bg-white hover:border-primary-red hover:text-primary-red uppercase tracking-widest font-bold text-[10px] h-12 px-8"
            onClick={async () => {
              if(confirm("This will reset your menu data. Continue?")) {
                await seedDatabase();
              }
            }}
          >
            <Database className="mr-2 h-4 w-4" />
            Seed Sample Data
          </Button>
        </div>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Today's Revenue", val: `₱${stats.totalRevenue.toLocaleString()}`, icon: TrendingUp },
          { label: "Pending Orders", val: stats.pendingOrders, icon: ShoppingBag },
          { label: "On The Way", val: stats.onTheWay, icon: Truck },
          { label: "Low Stock Items", val: stats.lowStock, icon: AlertCircle }
        ].map((stat, i) => (
          <Card key={i} className="rounded-none border-2 border-border-custom bg-white p-8 text-center space-y-2">
            <div className="text-3xl font-sans font-black text-primary-red">{stat.val}</div>
            <div className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground opacity-60">{stat.label}</div>
          </Card>
        ))}
      </section>

      <Tabs defaultValue="orders" className="space-y-8">
        <TabsList className="bg-soft-gray p-1 rounded-none border-2 border-border-custom h-14 w-full md:w-auto">
          <TabsTrigger value="orders" className="rounded-none h-full px-8 uppercase tracking-widest font-bold text-[10px] data-[state=active]:bg-ink data-[state=active]:text-white">Active Orders</TabsTrigger>
          <TabsTrigger value="inventory" className="rounded-none h-full px-8 uppercase tracking-widest font-bold text-[10px] data-[state=active]:bg-ink data-[state=active]:text-white">Inventory Manager</TabsTrigger>
          <TabsTrigger value="settings" className="rounded-none h-full px-8 uppercase tracking-widest font-bold text-[10px] data-[state=active]:bg-ink data-[state=active]:text-white">Branch Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-6">
          <Card className="rounded-none border-2 border-border-custom bg-white overflow-hidden">
            <CardHeader className="bg-soft-gray border-b-2 border-border-custom px-8 py-4">
              <CardTitle className="text-xs uppercase tracking-[3px] font-bold text-ink">Live Order Tracking Feed</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-cream">
                  <TableRow className="border-b-2 border-border-custom hover:bg-cream">
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Order ID</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Date</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Customer Info</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Total</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Status</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id} className="border-b border-soft-gray hover:bg-cream/50 transition-colors">
                      <TableCell className="px-8 py-6 font-mono text-xs">#{order.id.slice(-6).toUpperCase()}</TableCell>
                      <TableCell className="px-8 py-6 text-[10px] uppercase tracking-wider font-bold text-muted-foreground">
                        {order.createdAt?.toDate ? format(order.createdAt.toDate(), 'MMM d, h:mm a') : 'Just now'}
                      </TableCell>
                      <TableCell className="px-8 py-6">
                        <div className="font-serif italic text-lg text-ink">{order.phone}</div>
                        <div className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground line-clamp-1">{order.address}</div>
                      </TableCell>
                      <TableCell className="px-8 py-6 font-sans font-black text-primary-red">₱{order.totalAmount}</TableCell>
                      <TableCell className="px-8 py-6">
                        <Badge className={`rounded-none border-none px-4 py-1 text-[10px] uppercase tracking-widest font-bold text-white ${
                          order.status === 'pending' ? 'bg-orange-500' :
                          order.status === 'preparing' ? 'bg-blue-500' :
                          order.status === 'ready' ? 'bg-green-500' :
                          order.status === 'on the way' ? 'bg-purple-500' :
                          'bg-gray-500'
                        }`}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-8 py-6 text-right">
                        <Select
                          value={order.status}
                          onValueChange={(val: OrderStatus) => updateOrderStatus(order.id, val)}
                        >
                          <SelectTrigger className="w-[180px] ml-auto rounded-none border-2 border-border-custom bg-white h-10 text-[10px] uppercase tracking-widest font-bold">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-none border-2 border-border-custom">
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="preparing">Preparing</SelectItem>
                            <SelectItem value="ready">Ready</SelectItem>
                            <SelectItem value="on the way">On the Way</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-6">
          <Card className="rounded-none border-2 border-border-custom bg-white overflow-hidden">
            <CardHeader className="bg-soft-gray border-b-2 border-border-custom px-8 py-4 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs uppercase tracking-[3px] font-bold text-ink">Inventory Pulse</CardTitle>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger
                  render={
                    <Button className="bg-ink hover:bg-primary-red text-white rounded-none h-10 px-6 uppercase tracking-widest font-bold text-[10px]">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Product
                    </Button>
                  }
                />
                <DialogContent className="sm:max-w-[500px] rounded-none border-2 border-primary-red bg-cream">
                  <DialogHeader>
                    <DialogTitle className="font-serif italic text-2xl text-primary-red">Add New Product</DialogTitle>
                    <DialogDescription className="text-xs uppercase tracking-wider">
                      Create a new pizza or item for your menu.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={addProduct} className="grid gap-6 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label className="text-[10px] uppercase tracking-widest font-bold opacity-70">Name</Label>
                        <Input 
                          required
                          value={newItem.name}
                          onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                          className="rounded-none border-border-custom bg-white h-10"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label className="text-[10px] uppercase tracking-widest font-bold opacity-70">Category</Label>
                        <Select
                          value={newItem.category}
                          onValueChange={(val) => setNewItem({...newItem, category: val})}
                        >
                          <SelectTrigger className="rounded-none border-border-custom bg-white h-10 text-[10px] uppercase tracking-widest font-bold">
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                          <SelectContent className="rounded-none border-2 border-border-custom">
                            {categories.map(cat => (
                              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label className="text-[10px] uppercase tracking-widest font-bold opacity-70">Description</Label>
                      <Input 
                        required
                        value={newItem.description}
                        onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                        className="rounded-none border-border-custom bg-white h-10"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label className="text-[10px] uppercase tracking-widest font-bold opacity-70">Price (₱)</Label>
                        <Input 
                          type="number"
                          required
                          value={newItem.price}
                          onChange={(e) => setNewItem({...newItem, price: Number(e.target.value)})}
                          className="rounded-none border-border-custom bg-white h-10"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label className="text-[10px] uppercase tracking-widest font-bold opacity-70">Initial Stock</Label>
                        <Input 
                          type="number"
                          required
                          value={newItem.inventoryCount}
                          onChange={(e) => setNewItem({...newItem, inventoryCount: Number(e.target.value)})}
                          className="rounded-none border-border-custom bg-white h-10"
                        />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label className="text-[10px] uppercase tracking-widest font-bold opacity-70">Image URL</Label>
                      <Input 
                        required
                        value={newItem.image}
                        onChange={(e) => setNewItem({...newItem, image: e.target.value})}
                        placeholder="https://picsum.photos/seed/pizza/400/400"
                        className="rounded-none border-border-custom bg-white h-10"
                      />
                    </div>
                    <DialogFooter>
                      <Button type="submit" className="bg-primary-red hover:bg-dark-red text-white w-full rounded-none h-12 font-bold uppercase tracking-widest">Create Product</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-cream">
                  <TableRow className="border-b-2 border-border-custom hover:bg-cream">
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Item</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Stock Level</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Price</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink">Status</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink text-right">Update Stock</TableHead>
                    <TableHead className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-ink text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuItems.map((item) => (
                    <TableRow key={item.id} className="border-b border-soft-gray hover:bg-cream/50 transition-colors">
                      <TableCell className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <img src={item.image} className="h-12 w-12 rounded-none object-cover border border-border-custom" referrerPolicy="no-referrer" />
                          <div className="flex flex-col">
                            <span className="font-serif italic text-lg text-ink">{item.name}</span>
                            <span className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground">{categories.find(c => c.id === item.category)?.name}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="flex-1 h-2 bg-soft-gray rounded-none overflow-hidden border border-border-custom">
                            <div 
                              className={`h-full transition-all ${item.inventoryCount > 20 ? 'bg-green-500' : item.inventoryCount > 10 ? 'bg-orange-500' : 'bg-primary-red'}`}
                              style={{ width: `${Math.min(100, (item.inventoryCount / 50) * 100)}%` }}
                            />
                          </div>
                          <span className="font-sans font-black text-ink min-w-[30px]">{item.inventoryCount}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-8 py-6 font-sans font-black text-primary-red">₱{item.price}</TableCell>
                      <TableCell className="px-8 py-6">
                        <Badge className={`rounded-none border-none px-4 py-1 text-[10px] uppercase tracking-widest font-bold text-white ${item.isAvailable ? 'bg-green-500' : 'bg-primary-red'}`}>
                          {item.isAvailable ? 'Available' : 'Out of Stock'}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-8 py-6 text-right">
                        <Input 
                          type="number" 
                          className="w-24 ml-auto rounded-none border-2 border-border-custom h-10 text-center font-bold"
                          value={item.inventoryCount}
                          onChange={(e) => updateInventory(item.id, Number(e.target.value))}
                        />
                      </TableCell>
                      <TableCell className="px-8 py-6 text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-muted-foreground hover:text-primary-red rounded-none"
                          onClick={() => deleteProduct(item.id)}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="max-w-xl mx-auto">
            <Card className="rounded-none border-2 border-border-custom bg-white p-12 space-y-8">
              <div className="space-y-2 text-center">
                <h3 className="font-serif italic text-3xl text-primary-red">Branch Configuration</h3>
                <p className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground">Manage delivery fees and thresholds</p>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase tracking-widest font-bold opacity-70">Base Delivery Fee (₱)</Label>
                  <Input 
                    type="number" 
                    className="rounded-none border-2 border-border-custom h-12 bg-cream font-bold"
                    value={settings.baseFee}
                    onChange={(e) => setSettings({ ...settings, baseFee: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase tracking-widest font-bold opacity-70">Free Delivery Threshold (₱)</Label>
                  <Input 
                    type="number" 
                    className="rounded-none border-2 border-border-custom h-12 bg-cream font-bold"
                    value={settings.freeDeliveryThreshold}
                    onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })}
                  />
                </div>
                <Button className="w-full bg-primary-red hover:bg-dark-red text-white rounded-none h-14 font-bold uppercase tracking-widest border-b-4 border-dark-red" onClick={updateSettings}>
                  Save Settings
                </Button>
              </div>
              <div className="bg-soft-gray p-6 border-l-4 border-gold flex gap-4">
                <AlertCircle className="h-5 w-5 text-primary-red shrink-0" />
                <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground leading-relaxed">
                  These settings affect all new orders. Free delivery threshold applies to the subtotal before delivery fees.
                </p>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
