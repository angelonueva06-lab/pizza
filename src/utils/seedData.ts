import { collection, addDoc, getDocs, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';

const CATEGORIES = [
  { name: 'Signature Pizzas', description: 'Our world-famous pizza recipes' },
  { name: 'Classic Pizzas', description: 'Traditional favorites' },
  { name: 'Sides', description: 'Perfect companions for your pizza' },
  { name: 'Drinks', description: 'Refreshing beverages' }
];

const MENU_ITEMS = [
  {
    name: 'King\'s Supreme',
    description: 'Loaded with pepperoni, Italian sausage, bell peppers, onions, and mushrooms.',
    price: 499,
    categoryName: 'Signature Pizzas',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop',
    isAvailable: true,
    inventoryCount: 50
  },
  {
    name: 'Meat Lovers',
    description: 'A carnivore\'s dream with ham, bacon, pepperoni, and sausage.',
    price: 549,
    categoryName: 'Signature Pizzas',
    image: 'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?q=80&w=1974&auto=format&fit=crop',
    isAvailable: true,
    inventoryCount: 40
  },
  {
    name: 'Hawaiian Delight',
    description: 'The classic sweet and savory combo of ham and pineapple.',
    price: 449,
    categoryName: 'Classic Pizzas',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop',
    isAvailable: true,
    inventoryCount: 60
  },
  {
    name: 'Pepperoni Feast',
    description: 'Double the pepperoni, double the cheese.',
    price: 429,
    categoryName: 'Classic Pizzas',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=1780&auto=format&fit=crop',
    isAvailable: true,
    inventoryCount: 100
  },
  {
    name: 'Garlic Parmesan Wings',
    description: '6 pieces of crispy wings tossed in garlic parmesan sauce.',
    price: 249,
    categoryName: 'Sides',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?q=80&w=2080&auto=format&fit=crop',
    isAvailable: true,
    inventoryCount: 30
  },
  {
    name: 'Cheesy Garlic Bread',
    description: 'Toasted baguette with garlic butter and melted mozzarella.',
    price: 129,
    categoryName: 'Sides',
    image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?q=80&w=2070&auto=format&fit=crop',
    isAvailable: true,
    inventoryCount: 80
  },
  {
    name: 'Coke 1.5L',
    description: 'Refreshing Coca-Cola 1.5 Liter bottle.',
    price: 99,
    categoryName: 'Drinks',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=2070&auto=format&fit=crop',
    isAvailable: true,
    inventoryCount: 200
  }
];

export async function seedDatabase() {
  const batch = writeBatch(db);

  // Clear existing
  const catSnap = await getDocs(collection(db, 'categories'));
  catSnap.forEach(d => deleteDoc(doc(db, 'categories', d.id)));
  
  const itemSnap = await getDocs(collection(db, 'menuItems'));
  itemSnap.forEach(d => deleteDoc(doc(db, 'menuItems', d.id)));

  // Add categories
  const categoryMap: Record<string, string> = {};
  for (const cat of CATEGORIES) {
    const docRef = await addDoc(collection(db, 'categories'), cat);
    categoryMap[cat.name] = docRef.id;
  }

  // Add items
  for (const item of MENU_ITEMS) {
    const { categoryName, ...itemData } = item;
    await addDoc(collection(db, 'menuItems'), {
      ...itemData,
      categoryId: categoryMap[categoryName]
    });
  }

  // Add default settings
  const settingsSnap = await getDocs(collection(db, 'settings'));
  if (settingsSnap.empty) {
    await addDoc(collection(db, 'settings'), {
      baseFee: 50,
      freeDeliveryThreshold: 500
    });
  }

  console.log("Database seeded successfully!");
}
