import 'dotenv/config';
import { PrismaClient, Role } from '../app/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const products = [
  {
    name: 'MacBook Pro 16"',
    description:
      'Apple M3 Max chip with 16-core CPU and 40-core GPU. Up to 128GB unified memory. 16-inch Liquid Retina XDR display. All-day battery life. Built for the most demanding workflows.',
    price: 3499.99,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
    category: 'Laptops',
    stock: 15,
    featured: true,
  },
  {
    name: 'iPhone 15 Pro Max',
    description:
      'Titanium design with A17 Pro chip. 48MP main camera with 5x optical zoom. USB 3 speeds. All-day battery life. Action button for instant access to your favourite features.',
    price: 1199.99,
    imageUrl: 'https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=800',
    category: 'Smartphones',
    stock: 42,
    featured: true,
  },
  {
    name: 'Sony WH-1000XM5',
    description:
      'Industry-leading noise cancelling headphones with two chips and eight microphones. Exceptional call quality with Auto NC Optimizer. Up to 30 hours battery life with quick charging.',
    price: 349.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
    category: 'Audio',
    stock: 28,
    featured: true,
  },
  {
    name: 'Samsung 65" QLED 4K TV',
    description:
      'Quantum HDR with 144Hz refresh rate for smooth gaming and stunning picture quality. Neo Quantum Processor 4K powered by AI upscaling. Smart TV with all streaming apps built-in.',
    price: 1799.99,
    imageUrl: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800',
    category: 'TVs',
    stock: 10,
    featured: false,
  },
  {
    name: 'iPad Pro 12.9"',
    description:
      'M2 chip for unbeatable performance. Stunning Liquid Retina XDR display with ProMotion. Apple Pencil hover. Wi-Fi 6E for ultra-fast connectivity. Works with Magic Keyboard and Apple Pencil.',
    price: 1099.99,
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800',
    category: 'Tablets',
    stock: 20,
    featured: true,
  },
  {
    name: 'ASUS ROG Strix G16 Gaming Laptop',
    description:
      'Intel Core i9-14900HX processor, NVIDIA GeForce RTX 4080 GPU, 32GB DDR5 RAM, 1TB NVMe SSD. 16-inch QHD 240Hz display with ROG Nebula Display technology.',
    price: 2299.99,
    imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800',
    category: 'Laptops',
    stock: 8,
    featured: false,
  },
  {
    name: 'Apple Watch Series 9',
    description:
      'The most advanced Apple Watch yet. S9 chip doubles the Neural Engine for powerful on-device processing. New Double Tap gesture. Brighter always-on display. Carbon neutral.',
    price: 399.99,
    imageUrl: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800',
    category: 'Wearables',
    stock: 35,
    featured: false,
  },
  {
    name: 'LG UltraWide 34" Monitor',
    description:
      '34-inch 21:9 curved IPS QHD display for immersive viewing. 160Hz refresh rate with AMD FreeSync Premium. HDR400 for vibrant colors. USB-C connectivity with 96W power delivery.',
    price: 699.99,
    imageUrl: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=800',
    category: 'Monitors',
    stock: 12,
    featured: false,
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description:
      'Built-in S Pen with 2.8ms latency for intuitive writing and drawing. 200MP camera with AI zoom. Snapdragon 8 Gen 3 for Galaxy. Titanium design. 5000mAh battery.',
    price: 1299.99,
    imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800',
    category: 'Smartphones',
    stock: 25,
    featured: true,
  },
  {
    name: 'Bose QuietComfort 45',
    description:
      'World-class noise cancellation, outstanding sound, and all-day comfort. Up to 24 hours of battery life. Multipoint connection for two Bluetooth devices simultaneously.',
    price: 279.99,
    imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800',
    category: 'Audio',
    stock: 18,
    featured: false,
  },
  {
    name: 'Nintendo Switch OLED',
    description:
      'Enhanced gaming with vibrant 7-inch OLED screen. Wide adjustable stand and wired LAN port in dock. 64GB of internal storage with enhanced audio.',
    price: 349.99,
    imageUrl: 'https://images.unsplash.com/photo-1585184394271-4c0a47dc59c9?w=800',
    category: 'Gaming',
    stock: 30,
    featured: false,
  },
  {
    name: 'Logitech MX Master 3S',
    description:
      'Advanced wireless mouse with 8K DPI sensor and ultra-fast MagSpeed scrolling. Connects to up to 3 computers. USB-C charging with 70-day battery life.',
    price: 99.99,
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800',
    category: 'Accessories',
    stock: 50,
    featured: false,
  },
];

async function main(): Promise<void> {
  console.log('🌱 Starting database seed...');

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const hashedAdminPassword = await bcrypt.hash('Admin123!', 12);
  const hashedUserPassword = await bcrypt.hash('User123!', 12);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@techstore.com',
      password: hashedAdminPassword,
      name: 'Admin User',
      role: Role.ADMIN,
    },
  });

  const regularUser = await prisma.user.create({
    data: {
      email: 'user@techstore.com',
      password: hashedUserPassword,
      name: 'John Doe',
      role: Role.USER,
    },
  });

  console.log(`✅ Created users: ${adminUser.email}, ${regularUser.email}`);

  for (const productData of products) {
    await prisma.product.create({ data: productData });
  }

  console.log(`✅ Created ${products.length} products`);
  console.log('🎉 Seed completed successfully!');
  console.log('\nTest credentials:');
  console.log('  Admin: admin@techstore.com / Admin123!');
  console.log('  User:  user@techstore.com  / User123!');
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
