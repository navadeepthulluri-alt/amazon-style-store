const { useState, useEffect, useMemo } = React;

// =========================================================================
// SUPABASE CONFIGURATION (Paste your Supabase Project URL and anon key here)
// =========================================================================
const SUPABASE_URL = 'https://mkcmkqeuvcwpdmosevma.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_sbcfcTA_qs-eJ79rPfmAAQ_rMVrGDid';

const hasSupabaseConfig =
  SUPABASE_URL &&
  !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

const supabaseClient = hasSupabaseConfig && window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Format numbers into Indian Rupees (₹)
const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Math.round(Number(amount) || 0));

// =========================================================================
// 40 SEEDED PRODUCTS ACROSS 8 CATEGORIES
// =========================================================================
const INITIAL_PRODUCTS = [
  // Electronics
  { id: '1', title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones', category: 'Electronics', price: 29990, originalPrice: 34990, rating: 4.8, reviewCount: 14250, isPrime: true, stock: 18, brand: 'Sony', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80', badge: '#1 Best Seller', description: 'Industry-leading noise cancellation with two processors and 8 microphones for unprecedented sound quality.', specs: ['Up to 30-hour battery life', 'Ultra-comfortable light design', 'Multipoint connection'] },
  { id: '2', title: 'Samsung 65-Inch Class OLED 4K Smart TV S90C', category: 'Electronics', price: 184990, originalPrice: 239990, rating: 4.7, reviewCount: 3820, isPrime: true, stock: 7, brand: 'Samsung', image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&q=80', badge: "Amazon's Choice", description: 'Mind-blowing OLED picture quality with Neural Quantum Processor and Dolby Atmos Built-In sound.', specs: ['Quantum HDR OLED', '140Hz Refresh Rate', 'Motion Xcelerator Turbo Pro'] },
  { id: '3', title: 'JBL Flip 6 Waterproof Portable Bluetooth Speaker', category: 'Electronics', price: 9999, originalPrice: 12999, rating: 4.6, reviewCount: 28910, isPrime: true, stock: 45, brand: 'JBL', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80', badge: 'Limited time deal', description: 'Louder, more powerful sound with 2-way speaker system designed to deliver crisp, clear audio.', specs: ['IP67 Waterproof and Dustproof', '12 Hours of Playtime', 'PartyBoost compatible'] },
  { id: '4', title: 'Canon EOS R6 Mark II Full-Frame Mirrorless Camera', category: 'Electronics', price: 215990, originalPrice: 239990, rating: 4.9, reviewCount: 1120, isPrime: true, stock: 5, brand: 'Canon', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80', badge: 'Pro Choice', description: 'High-performance mirrorless camera featuring 24.2 MP CMOS sensor, 4K60p video, and Dual Pixel CMOS AF II.', specs: ['40 fps Electronic Shutter', 'In-Body Image Stabilization', 'Dual SD Card Slots'] },
  { id: '5', title: 'Bose Smart Soundbar 900 with Dolby Atmos', category: 'Electronics', price: 79900, originalPrice: 94900, rating: 4.5, reviewCount: 4530, isPrime: true, stock: 12, brand: 'Bose', image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=80', badge: 'Save ₹15,000', description: 'The most immersive Bose soundbar for all your content with custom dipole transducers.', specs: ['Dolby Atmos & Bose TrueSpace', 'Wi-Fi, Bluetooth, AirPlay 2', 'Built-in Alexa & Google Assistant'] },

  // Computers & Accessories
  { id: '6', title: 'Apple MacBook Air 15-inch M3 Chip (16GB RAM, 512GB SSD)', category: 'Computers & Accessories', price: 134900, originalPrice: 144900, rating: 4.9, reviewCount: 5410, isPrime: true, stock: 22, brand: 'Apple', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80', badge: '#1 Best Seller', description: 'Strikingly thin and fast laptop with up to 18 hours of battery life and a Liquid Retina display.', specs: ['M3 8-core CPU, 10-core GPU', '15.3-inch Liquid Retina Display', 'MagSafe 3 charging port'] },
  { id: '7', title: 'LG UltraGear 34-Inch Curved Gaming Monitor WQHD 160Hz', category: 'Computers & Accessories', price: 38999, originalPrice: 52999, rating: 4.7, reviewCount: 8920, isPrime: true, stock: 14, brand: 'LG', image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80', badge: '26% OFF', description: 'Immersive curved display with 1ms MBR response time, AMD FreeSync Premium, and HDR10 support.', specs: ['3440 x 1440 WQHD', '160Hz Refresh Rate', '3-Side Virtually Borderless'] },
  { id: '8', title: 'Keychron K2 Wireless Mechanical Keyboard (RGB Backlit)', category: 'Computers & Accessories', price: 8499, originalPrice: 9999, rating: 4.6, reviewCount: 6720, isPrime: true, stock: 30, brand: 'Keychron', image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80', badge: 'Popular', description: 'Compact 75% layout mechanical keyboard with Gateron switches and Mac/Windows cross-compatibility.', specs: ['Bluetooth 5.1 & Wired', '4000 mAh Battery', 'Connects up to 3 devices'] },
  { id: '9', title: 'Logitech MX Master 3S Wireless Performance Mouse', category: 'Computers & Accessories', price: 9995, originalPrice: 11495, rating: 4.8, reviewCount: 19400, isPrime: true, stock: 50, brand: 'Logitech', image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&q=80', badge: "Amazon's Choice", description: 'Quiet Click mouse with 8K DPI track-on-glass sensor and MagSpeed electromagnetic scrolling wheel.', specs: ['8,000 DPI Optical Sensor', 'Quiet Clicks Technology', 'Multi-device cross-computer flow'] },
  { id: '10', title: 'Samsung T7 Shield 2TB Portable External Solid State Drive', category: 'Computers & Accessories', price: 16499, originalPrice: 21999, rating: 4.8, reviewCount: 15300, isPrime: true, stock: 40, brand: 'Samsung', image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&q=80', badge: 'Top Rated', description: 'Rugged, durable external SSD delivering up to 1,050 MB/s transfer speeds with IP65 protection.', specs: ['Read speeds up to 1050 MB/s', 'Drop resistant up to 9.8 ft', 'USB 3.2 Gen 2 compatible'] },

  // Home & Kitchen
  { id: '11', title: 'Ninja AF101 Air Fryer 4-Quart Capacity (Grey)', category: 'Home & Kitchen', price: 9499, originalPrice: 13999, rating: 4.8, reviewCount: 78500, isPrime: true, stock: 60, brand: 'Ninja', image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=80', badge: '#1 Best Seller', description: 'Air fry with up to 75% less fat than traditional frying methods; multi-function for roast, reheat & dehydrate.', specs: ['4-Quart Ceramic Coated Basket', 'Temperature range 105°F to 400°F', 'Dishwasher safe parts'] },
  { id: '12', title: 'Breville Barista Touch Espresso Machine (Stainless Steel)', category: 'Home & Kitchen', price: 89990, originalPrice: 109990, rating: 4.7, reviewCount: 4210, isPrime: true, stock: 8, brand: 'Breville', image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=600&q=80', badge: 'Premium Pick', description: 'Automated touchscreen coffee machine with integrated grinder and microfoam milk texturing.', specs: ['3-second heat-up system', 'Built-in precision conical grinder', 'Pre-programmed coffee menus'] },
  { id: '13', title: 'iRobot Roomba Combo j7+ Robot Vacuum & Mop', category: 'Home & Kitchen', price: 69900, originalPrice: 94900, rating: 4.4, reviewCount: 3120, isPrime: true, stock: 15, brand: 'iRobot', image: 'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?w=600&q=80', badge: 'Save ₹25,000', description: 'Hands-free robot vacuum and mop that detects and avoids obstacles and empties itself.', specs: ['Auto-Retracting Mopping System', 'Clean Base Automatic Dirt Disposal', 'PrecisionVision Navigation'] },
  { id: '14', title: 'Vitamix A3500 Ascent Series Smart Blender (Graphite)', category: 'Home & Kitchen', price: 59990, originalPrice: 67990, rating: 4.8, reviewCount: 3890, isPrime: true, stock: 11, brand: 'Vitamix', image: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=600&q=80', badge: 'Chef Favorite', description: 'Five program settings for smoothies, hot soups, frozen desserts, dips & spreads.', specs: ['Programmable Timer', 'Touch Screen Controls', 'Self-cleaning program'] },
  { id: '15', title: 'Ember Temperature Control Smart Mug 2 (14 oz, Black)', category: 'Home & Kitchen', price: 14999, originalPrice: 17999, rating: 4.5, reviewCount: 11400, isPrime: true, stock: 25, brand: 'Ember', image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80', badge: 'Gift Idea', description: 'Maintain your chosen drinking temperature for hot beverages with app control.', specs: ['80 min battery / All day on coaster', 'Temperature range 120°F - 145°F', 'Auto sleep smart sensor'] },

  // Fashion
  { id: '16', title: "Legendary Whitetails Men's Journeyman Rugged Shirt Jacket", category: 'Fashion', price: 4999, originalPrice: 6999, rating: 4.7, reviewCount: 22100, isPrime: true, stock: 35, brand: 'Legendary Whitetails', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80', badge: '#1 Best Seller', description: 'Rugged flannel fleece lining with durable hardware for outdoors and everyday style.', specs: ['100% Heavy Flannel Cotton', 'Hand warmer side pockets', 'Relaxed comfortable fit'] },
  { id: '17', title: "adidas Women's Cloudfoam Pure 2.0 Running Shoes", category: 'Fashion', price: 4499, originalPrice: 6499, rating: 4.6, reviewCount: 41200, isPrime: true, stock: 70, brand: 'adidas', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80', badge: 'Top Seller', description: 'Ultra-soft memory foam sockliner paired with Cloudfoam cushioning for all-day walkability.', specs: ['Breathable textile upper', 'Durable rubber outsole', 'Lightweight cushioning'] },
  { id: '18', title: "Fossil Men's Derrick Leather RFID Blocking Bifold Wallet", category: 'Fashion', price: 3299, originalPrice: 4799, rating: 4.7, reviewCount: 18400, isPrime: true, stock: 40, brand: 'Fossil', image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80', badge: "Amazon's Choice", description: 'Genuine leather bifold wallet with built-in RFID lining to protect cards.', specs: ['100% Genuine Leather', '8 credit card slots', '2 flip ID windows'] },
  { id: '19', title: 'Ray-Ban RB3025 Classic Aviator Sunglasses (Gold/G-15 Green)', category: 'Fashion', price: 11490, originalPrice: 14490, rating: 4.7, reviewCount: 19800, isPrime: true, stock: 20, brand: 'Ray-Ban', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80', badge: 'Iconic Style', description: 'Timeless aviator frame with 100% UV protection glass lenses.', specs: ['100% UV400 Protection', 'Lightweight metal frame', 'Includes protective case'] },
  { id: '20', title: 'Carhartt Unisex Legacy Deluxe Work Laptop Backpack', category: 'Fashion', price: 7499, originalPrice: 9499, rating: 4.8, reviewCount: 9500, isPrime: true, stock: 28, brand: 'Carhartt', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80', badge: 'Heavy Duty', description: 'Heavy-duty water-repellent backpack built to carry laptops and gear.', specs: ['Water-repellent finish', 'Dedicated laptop sleeve', 'Padded shoulder straps'] },

  // Books
  { id: '21', title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits', category: 'Books', price: 699, originalPrice: 1199, rating: 4.9, reviewCount: 132000, isPrime: true, stock: 120, brand: 'Avery Publishing', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80', badge: '#1 Overall Best Seller', description: 'Tiny Changes, Remarkable Results. The definitive guide to breaking bad habits.', specs: ['Hardcover Edition', '320 Pages', 'International Bestseller'] },
  { id: '22', title: 'The Psychology of Money: Timeless lessons on wealth & greed', category: 'Books', price: 499, originalPrice: 799, rating: 4.8, reviewCount: 56400, isPrime: true, stock: 90, brand: 'Harriman House', image: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=600&q=80', badge: 'Must Read', description: 'Morgan Housel shares 19 short stories exploring how people think about money.', specs: ['Paperback Edition', '256 Pages', 'Finance Bestseller'] },
  { id: '23', title: 'Dune (Deluxe Hardcover Edition) by Frank Herbert', category: 'Books', price: 1899, originalPrice: 3499, rating: 4.8, reviewCount: 44100, isPrime: true, stock: 45, brand: 'Ace Books', image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80', badge: '45% OFF', description: 'Collector hardcover edition of the sci-fi masterpiece.', specs: ['Deluxe Hardcover', '688 Pages', 'Sci-Fi Classic'] },
  { id: '24', title: 'Clean Code: A Handbook of Agile Software Craftsmanship', category: 'Books', price: 2999, originalPrice: 4299, rating: 4.7, reviewCount: 11200, isPrime: true, stock: 32, brand: 'Pearson', image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80', badge: 'Developer Essential', description: 'Robert C. Martin presents paradigms for writing readable, maintainable code.', specs: ['464 Pages', 'Software Engineering Guide', 'Practical Case Studies'] },
  { id: '25', title: 'The Creative Act: A Way of Being by Rick Rubin', category: 'Books', price: 1499, originalPrice: 2499, rating: 4.8, reviewCount: 16800, isPrime: true, stock: 60, brand: 'Penguin Press', image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&q=80', badge: 'Bestseller', description: 'Rick Rubin distills what he has learned about creativity over decades.', specs: ['Clothbound Hardcover', '432 Pages', '78 Areas of Thought'] },

  // Gaming
  { id: '26', title: 'PlayStation 5 Console (Slim) – Disc Edition', category: 'Gaming', price: 54990, originalPrice: 59990, rating: 4.9, reviewCount: 38200, isPrime: true, stock: 16, brand: 'PlayStation', image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&q=80', badge: '#1 Best Seller', description: 'Lightning-fast loading with ultra-high speed SSD, haptic feedback, and 3D Audio.', specs: ['1TB SSD Storage', '4K-TV Gaming up to 120fps', 'Includes DualSense Controller'] },
  { id: '27', title: 'Nintendo Switch – OLED Model w/ White Joy-Con', category: 'Gaming', price: 31999, originalPrice: 34999, rating: 4.9, reviewCount: 64100, isPrime: true, stock: 29, brand: 'Nintendo', image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=600&q=80', badge: "Amazon's Choice", description: '7-inch vibrant OLED screen, wide adjustable stand, and 64 GB internal storage.', specs: ['7-inch OLED Screen', 'Enhanced Audio', 'TV, Tabletop & Handheld Modes'] },
  { id: '28', title: 'Xbox Wireless Controller – Carbon Black', category: 'Gaming', price: 5390, originalPrice: 6490, rating: 4.8, reviewCount: 89200, isPrime: true, stock: 85, brand: 'Microsoft', image: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=600&q=80', badge: 'Save ₹1,100', description: 'Sculpted surfaces and refined geometry for comfort during gameplay.', specs: ['Hybrid D-pad & Textured Grip', 'Dedicated Share Button', 'Xbox Wireless & Bluetooth'] },
  { id: '29', title: 'Razer BlackShark V2 Pro Wireless Gaming Headset', category: 'Gaming', price: 15999, originalPrice: 18999, rating: 4.6, reviewCount: 12400, isPrime: true, stock: 24, brand: 'Razer', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&q=80', badge: 'Esports Pro', description: 'HyperSpeed Wireless technology with 50mm Titanium drivers and detachable mic.', specs: ['70 Hours Battery Life', 'THX Spatial Audio', 'Noise-isolating ear cushions'] },
  { id: '30', title: 'Meta Quest 3 128GB — Breakthrough Mixed Reality Headset', category: 'Gaming', price: 49990, originalPrice: 54990, rating: 4.7, reviewCount: 8450, isPrime: true, stock: 19, brand: 'Meta', image: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=600&q=80', badge: 'Hot Release', description: 'Transform your room with full-color passthrough mixed reality.', specs: ['4K+ Infinite Display', 'Snapdragon XR2 Gen 2', 'Touch Plus Controllers'] },

  // Watches & Wearables
  { id: '31', title: 'Apple Watch Ultra 2 [GPS + Cellular 49mm] Titanium Case', category: 'Watches & Wearables', price: 89900, originalPrice: 94900, rating: 4.9, reviewCount: 4120, isPrime: true, stock: 14, brand: 'Apple', image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600&q=80', badge: 'Adventure Ready', description: 'Rugged titanium smartwatch with bright display and precision dual-frequency GPS.', specs: ['36-hour battery life', '100m water resistance', 'Customizable Action button'] },
  { id: '32', title: 'Garmin fenix 7X Pro Sapphire Solar Multisport GPS Watch', category: 'Watches & Wearables', price: 94990, originalPrice: 109990, rating: 4.8, reviewCount: 2890, isPrime: true, stock: 9, brand: 'Garmin', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80', badge: 'Endurance King', description: 'Multisport GPS smartwatch with solar charging lens and built-in flashlight.', specs: ['Solar charging battery life', 'Multi-band GPS', '24/7 Health metrics'] },
  { id: '33', title: 'Samsung Galaxy Watch 6 Classic 47mm Bluetooth Smartwatch', category: 'Watches & Wearables', price: 29999, originalPrice: 40999, rating: 4.6, reviewCount: 5130, isPrime: true, stock: 27, brand: 'Samsung', image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&q=80', badge: 'Save ₹11,000', description: 'Rotating bezel, heart rate zones, and advanced sleep coaching.', specs: ['Stainless Steel Case', 'Sapphire Crystal Glass', 'Fitness & Sleep Tracking'] },
  { id: '34', title: "Seiko 5 Sports Automatic Men's Stainless Steel Watch", category: 'Watches & Wearables', price: 21500, originalPrice: 26500, rating: 4.8, reviewCount: 7420, isPrime: true, stock: 21, brand: 'Seiko', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80', badge: 'Classic Automatic', description: 'Automatic movement with rotating bezel and luminous hands.', specs: ['Automatic Movement', '41-hour power reserve', '100m Water Resistant'] },
  { id: '35', title: 'WHOOP 4.0 Health and Fitness Wearable with 12-Month Sub', category: 'Watches & Wearables', price: 23999, originalPrice: 26999, rating: 4.5, reviewCount: 6200, isPrime: true, stock: 33, brand: 'WHOOP', image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80', badge: 'Athlete Choice', description: 'Continuous monitoring for sleep, recovery, strain, and daily performance.', specs: ['Waterproof Battery Pack', 'Screen-free design', '12-month membership'] },

  // Sports & Fitness
  { id: '36', title: 'Bowflex SelectTech 552 Adjustable Dumbbells (Pair)', category: 'Sports & Fitness', price: 44990, originalPrice: 54990, rating: 4.8, reviewCount: 24900, isPrime: true, stock: 12, brand: 'Bowflex', image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&q=80', badge: '#1 Best Seller', description: 'Replaces multiple sets of weights; adjusts easily with a turn of a dial.', specs: ['5 to 52.5 lbs per dumbbell', 'Compact storage trays', 'Quick weight adjustment'] },
  { id: '37', title: 'YETI Rambler 36 oz Vacuum Insulated Stainless Steel Bottle', category: 'Sports & Fitness', price: 3999, originalPrice: 4799, rating: 4.9, reviewCount: 51200, isPrime: true, stock: 95, brand: 'YETI', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80', badge: "Amazon's Choice", description: 'Stainless steel bottle with double-wall vacuum insulation and leakproof cap.', specs: ['Dishwasher Safe', 'No Sweat Design', 'Double-wall insulated'] },
  { id: '38', title: 'Manduka PRO Yoga Mat 6mm Thick High Density Exercise Mat', category: 'Sports & Fitness', price: 9999, originalPrice: 12499, rating: 4.7, reviewCount: 8910, isPrime: true, stock: 34, brand: 'Manduka', image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80', badge: 'Studio Grade', description: 'Dense cushioning provides joint support and stability on any floor.', specs: ['6mm High-Density Cushion', 'Non-slip surface', 'Extra wide mat'] },
  { id: '39', title: 'Theragun Prime Percussive Therapy Deep Tissue Massage Gun', category: 'Sports & Fitness', price: 24990, originalPrice: 29990, rating: 4.7, reviewCount: 11300, isPrime: true, stock: 19, brand: 'Therabody', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=80', badge: 'Recovery Essential', description: 'Percussive therapy device designed to relieve muscle soreness and tension.', specs: ['16mm Amplitude', '5 Built-in Speeds', '120-Minute Battery Life'] },
  { id: '40', title: 'Coleman Sundome Camping Tent (4-Person, Green)', category: 'Sports & Fitness', price: 8999, originalPrice: 11999, rating: 4.7, reviewCount: 47600, isPrime: true, stock: 42, brand: 'Coleman', image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&q=80', badge: 'Outdoor Favorite', description: 'Weather-resistant 4-person dome tent for camping trips.', specs: ['Quick setup', 'Fits Queen Airbed', '9 x 7 ft footprint'] }
];

const CATEGORIES = [
  'All', 'Electronics', 'Computers & Accessories', 'Home & Kitchen',
  'Fashion', 'Books', 'Gaming', 'Watches & Wearables', 'Sports & Fitness'
];

const HERO_SLIDES = [
  { id: 1, title: 'Great Indian Festival — Up to 40% Off', subtitle: 'Upgrade your setup with top-rated headphones, OLED TVs, and smart gadgets in ₹.', bg: 'from-slate-900 via-blue-950 to-indigo-900', image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1600&q=80', cta: 'Shop Electronics', category: 'Electronics' },
  { id: 2, title: 'Kitchen Essentials & Smart Appliances', subtitle: 'Discover air fryers, espresso machines, and blenders with fast Prime delivery.', bg: 'from-amber-950 via-stone-900 to-neutral-900', image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1600&q=80', cta: 'Explore Home & Kitchen', category: 'Home & Kitchen' },
  { id: 3, title: 'Next-Gen Gaming Zone', subtitle: 'Consoles, wireless headsets, and curved displays ready for action.', bg: 'from-purple-950 via-indigo-950 to-slate-900', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1600&q=80', cta: 'Shop Gaming', category: 'Gaming' }
];

const StarRating = ({ rating, count, size = 'text-sm' }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.4;
  return (
    <div className="flex items-center space-x-1">
      <div className={`flex text-[#FFA41C] ${size}`}>
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) return <i key={i} className="fas fa-star"></i>;
          if (i === fullStars && hasHalfStar) return <i key={i} className="fas fa-star-half-alt"></i>;
          return <i key={i} className="far fa-star"></i>;
        })}
      </div>
      {count !== undefined && <span className="text-xs text-[#007185]">{Number(count).toLocaleString()}</span>}
    </div>
  );
};

const PrimeBadge = () => (
  <div className="inline-flex items-center select-none my-0.5">
    <span className="text-[#FFA41C] font-black italic text-xs mr-0.5">✓</span>
    <span className="text-[#00A8E1] font-extrabold tracking-tight text-xs">prime</span>
    <span className="text-[11px] text-gray-500 ml-1.5">FREE Delivery</span>
  </div>
);

function App() {
  const [userName, setUserName] = useState(() => localStorage.getItem('amazon_in_user') || 'Guest');
  const [deliveryLocation, setDeliveryLocation] = useState(() => localStorage.getItem('amazon_in_loc') || 'Hyderabad 500081');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [onlyPrime, setOnlyPrime] = useState(false);
  const [maxPrice, setMaxPrice] = useState(250000);

  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('amazon_in_cart')) || []; } catch { return []; }
  });
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('amazon_in_wishlist')) || []; } catch { return []; }
  });
  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('amazon_in_orders')) || []; } catch { return []; }
  });

  const [heroIndex, setHeroIndex] = useState(0);
  const [activeModal, setActiveModal] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [toast, setToast] = useState(null);

  // 3-Step Checkout State
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [shippingAddress, setShippingAddress] = useState({
    fullName: 'Navadeep Thulluri',
    street: 'Road No 12, Banjara Hills',
    city: 'Hyderabad',
    pincode: '500034',
    phone: '+91 98765 43210'
  });
  const [paymentMethod, setPaymentMethod] = useState('UPI (GPay / PhonePe / Paytm)');
  const [pincodeInput, setPincodeInput] = useState('500081');
  const [authForm, setAuthForm] = useState({ name: '', email: '' });

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => { localStorage.setItem('amazon_in_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('amazon_in_wishlist', JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { localStorage.setItem('amazon_in_orders', JSON.stringify(orders)); }, [orders]);

  // Sync with Supabase on load if keys are configured
  useEffect(() => {
    if (!supabaseClient) return;
    (async () => {
      try {
        const { data: supaOrders } = await supabaseClient
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });
        if (supaOrders && supaOrders.length > 0) {
          setOrders(supaOrders.map((o) => ({
            id: o.id,
            date: o.date || (o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN') : 'Recent'),
            items: o.items || [],
            total: Number(o.total_amount ?? o.total) || 0,
            shippingAddress: o.shipping_address || {
              fullName: o.customer_name || '',
              street: o.address || '',
              pincode: o.pincode || ''
            },
            paymentMethod: o.payment_method || 'UPI',
            status: o.status || 'Order Confirmed'
          })));
        }
        const { data: supaWish } = await supabaseClient.from('wishlist').select('*');
        if (supaWish && supaWish.length > 0) {
          setWishlist(supaWish.map((w) => ({
            id: w.product_id || w.id,
            title: w.title,
            price: Number(w.price),
            image: w.image,
            brand: w.brand
          })));
        }
      } catch (err) {
        console.warn('Supabase sync skipped:', err.message);
      }
    })();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, []);

  const addToCart = (product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prev, { ...product, quantity: qty }];
    });
    triggerToast(`Added "${product.title.slice(0, 30)}..." to Cart`);
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
          .filter((item) => item.quantity > 0)
    );
  };

  const toggleWishlist = async (product) => {
    const exists = wishlist.some((w) => w.id === product.id);
    const updated = exists
      ? wishlist.filter((w) => w.id !== product.id)
      : [...wishlist, product];
    setWishlist(updated);
    triggerToast(exists ? 'Removed from Wish List' : 'Saved to Wish List');

    if (supabaseClient) {
      try {
        if (exists) {
          await supabaseClient.from('wishlist').delete().eq('product_id', product.id);
        } else {
          await supabaseClient.from('wishlist').upsert({
            id: `wish_${product.id}`,
            product_id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            brand: product.brand
          });
        }
      } catch (err) {
        console.warn('Supabase wishlist sync error:', err.message);
      }
    }
  };

  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const cartItemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const handlePlaceOrder = async () => {
    const newOrder = {
      id: '408-' + Math.floor(1000000 + Math.random() * 9000000) + '-' + Math.floor(1000000 + Math.random() * 9000000),
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      items: [...cart],
      total: cartSubtotal,
      shippingAddress: { ...shippingAddress },
      paymentMethod,
      status: 'Order Confirmed • Arriving Tomorrow'
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setCheckoutStep(1);
    setActiveModal('orders');

    if (supabaseClient) {
      try {
        const { error } = await supabaseClient.from('orders').insert({
          id: newOrder.id,
          customer_name: shippingAddress.fullName,
          pincode: shippingAddress.pincode,
          address: `${shippingAddress.street}, ${shippingAddress.city}`,
          payment_method: paymentMethod,
          items: newOrder.items,
          total_amount: newOrder.total
        });
        if (error) {
          console.error('Supabase insert error:', error.message);
          triggerToast(`Order saved locally (${error.message})`, 'info');
        } else {
          triggerToast('Order saved to Supabase & placed!');
        }
      } catch (err) {
        console.warn('Supabase order insert failed:', err.message);
        triggerToast('Order placed locally');
      }
    } else {
      triggerToast('Order placed successfully!');
    }
  };

  const filteredProducts = useMemo(() => {
    return INITIAL_PRODUCTS
      .filter((p) => {
        const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
        const matchesSearch =
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.brand.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesPrime = !onlyPrime || p.isPrime;
        const matchesPrice = p.price <= maxPrice;
        return matchesCat && matchesSearch && matchesPrime && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [selectedCategory, searchQuery, onlyPrime, maxPrice, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#EAEDED]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] flex items-center space-x-3 bg-[#131921] text-white px-4 py-3 rounded-lg shadow-2xl border-l-4 border-[#FF9900]">
          <i className="fas fa-check-circle text-emerald-400 text-lg"></i>
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      <header className="sticky top-0 z-50 bg-[#131921] text-white select-none shadow-md">
        <div className="max-w-[1500px] mx-auto px-2 sm:px-4 h-[60px] flex items-center justify-between gap-2">
          <div
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
            className="flex items-center px-2 py-1.5 border border-transparent hover:border-white rounded cursor-pointer shrink-0"
          >
            <span className="text-2xl font-extrabold tracking-tighter text-white">
              amazon<span className="text-xs font-normal text-[#FF9900] ml-0.5">.in</span>
            </span>
          </div>

          <div
            onClick={() => setActiveModal('location')}
            className="hidden md:flex items-center space-x-1 px-2 py-1.5 border border-transparent hover:border-white rounded cursor-pointer shrink-0"
          >
            <i className="fas fa-map-marker-alt text-white mt-2 text-sm"></i>
            <div className="leading-tight">
              <p className="text-[11px] text-gray-300">Deliver to</p>
              <p className="text-xs font-bold text-white">{deliveryLocation}</p>
            </div>
          </div>

          <div className="flex-1 max-w-3xl mx-1 flex h-10 rounded-md overflow-hidden">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Amazon.in (40 products in ₹)..."
              className="w-full px-3 text-sm text-gray-900 bg-white outline-none"
            />
            <button className="bg-[#FEBD69] hover:bg-[#F3A847] text-[#131921] px-4 flex items-center justify-center">
              <i className="fas fa-search text-lg"></i>
            </button>
          </div>

          <span className={`hidden xl:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
            supabaseClient ? 'bg-emerald-900/80 text-emerald-300 border border-emerald-500/40' : 'bg-amber-900/70 text-amber-200 border border-amber-500/40'
          }`}>
            <i className={`fas ${supabaseClient ? 'fa-database' : 'fa-hdd'} mr-1.5`}></i>
            {supabaseClient ? 'Supabase Connected' : 'Local Mode'}
          </span>

          <div
            onClick={() => setActiveModal('auth')}
            className="hidden sm:flex flex-col justify-center px-2 py-1.5 border border-transparent hover:border-white rounded cursor-pointer leading-tight shrink-0"
          >
            <span className="text-[11px] text-gray-200">Hello, {userName}</span>
            <span className="text-xs font-bold">Account & Lists</span>
          </div>

          <div
            onClick={() => setActiveModal('orders')}
            className="hidden sm:flex flex-col justify-center px-2 py-1.5 border border-transparent hover:border-white rounded cursor-pointer leading-tight shrink-0"
          >
            <span className="text-[11px] text-gray-200">Returns</span>
            <span className="text-xs font-bold">& Orders ({orders.length})</span>
          </div>

          <div
            onClick={() => setShowCartDrawer(true)}
            className="flex items-end px-2 py-1.5 border border-transparent hover:border-white rounded cursor-pointer shrink-0 relative"
          >
            <i className="fas fa-shopping-cart text-2xl text-white"></i>
            <span className="ml-1 bg-[#FF9900] text-[#131921] px-1.5 rounded-full font-extrabold text-xs">
              {cartItemCount}
            </span>
          </div>
        </div>

        <nav className="bg-[#232F3E] text-white text-xs sm:text-sm px-2 sm:px-4 h-10 flex items-center space-x-1 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-2.5 py-1.5 rounded whitespace-nowrap border transition ${
                selectedCategory === category ? 'border-white font-bold bg-[#37475A]' : 'border-transparent hover:border-white'
              }`}
            >
              {category}
            </button>
          ))}
        </nav>
      </header>

      {selectedCategory === 'All' && !searchQuery && (
        <section className="relative max-w-[1500px] mx-auto w-full overflow-hidden">
          <div className="relative h-[260px] sm:h-[360px] w-full">
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === heroIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <img src={slide.image} alt={slide.title} className="w-full h-full object-cover brightness-75" />
                <div className={`absolute inset-0 bg-gradient-to-r ${slide.bg} opacity-65`}></div>
                <div className="absolute inset-0 hero-gradient"></div>
                <div className="absolute top-8 sm:top-12 left-6 sm:left-14 max-w-xl text-white z-20">
                  <span className="inline-block bg-[#FF9900] text-[#131921] text-xs font-extrabold px-2.5 py-0.5 rounded uppercase mb-2">
                    Amazon.in Special
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">{slide.title}</h2>
                  <p className="text-xs sm:text-base text-gray-200 mt-2 mb-4">{slide.subtitle}</p>
                  <button
                    onClick={() => setSelectedCategory(slide.category)}
                    className="bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow"
                  >
                    {slide.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <main className="max-w-[1500px] mx-auto w-full px-4 py-5 flex-1">
        <div className="bg-white px-4 py-3 rounded shadow-sm mb-5 flex flex-wrap items-center justify-between gap-3 border">
          <div className="text-sm text-gray-700">
            Showing <span className="font-bold text-[#0F1111]">{filteredProducts.length}</span> of{' '}
            <span className="font-bold">{INITIAL_PRODUCTS.length}</span> products
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-gray-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#F0F2F2] border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-medium outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Avg. Customer Review</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="w-full lg:w-64 shrink-0 space-y-4 bg-white p-4 rounded shadow-sm h-fit border">
            <div>
              <h4 className="font-bold text-sm mb-2">Delivery</h4>
              <label className="flex items-center space-x-2 cursor-pointer text-sm">
                <input
                  type="checkbox"
                  checked={onlyPrime}
                  onChange={(e) => setOnlyPrime(e.target.checked)}
                  className="rounded text-[#FF9900]"
                />
                <span className="text-[#00A8E1] font-extrabold italic">✓prime</span>
                <span className="text-xs text-gray-600">Eligible</span>
              </label>
            </div>
            <hr />
            <div>
              <div className="flex justify-between items-center mb-1">
                <h4 className="font-bold text-sm">Max Budget</h4>
                <span className="text-xs font-bold text-[#B12704]">{formatINR(maxPrice)}</span>
              </div>
              <input
                type="range"
                min="500"
                max="250000"
                step="500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#FF9900]"
              />
            </div>
          </aside>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlist.some((w) => w.id === product.id);
              const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
              return (
                <div key={product.id} className="bg-white rounded border hover:shadow-lg transition flex flex-col justify-between overflow-hidden relative group">
                  {product.badge && (
                    <span className="absolute top-0 left-0 z-10 bg-[#C7511F] text-white text-[11px] font-bold px-2.5 py-1 amazon-badge-clip">
                      {product.badge}
                    </span>
                  )}
                  <button
                    onClick={() => toggleWishlist(product)}
                    className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center"
                  >
                    <i className={`${isWishlisted ? 'fas fa-heart text-red-500' : 'far fa-heart text-gray-500'}`}></i>
                  </button>

                  <div
                    onClick={() => { setSelectedProduct(product); setActiveModal('product'); }}
                    className="h-52 bg-gray-50 p-4 flex items-center justify-center cursor-pointer overflow-hidden"
                  >
                    <img src={product.image} alt={product.title} className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform" />
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] uppercase text-gray-400 font-semibold">{product.brand}</span>
                      <h3
                        onClick={() => { setSelectedProduct(product); setActiveModal('product'); }}
                        className="text-sm font-medium text-[#0F1111] hover:text-[#C7511F] cursor-pointer line-clamp-2 mt-0.5 mb-1.5"
                      >
                        {product.title}
                      </h3>
                      <StarRating rating={product.rating} count={product.reviewCount} />
                      <div className="mt-2 flex items-baseline space-x-2">
                        <span className="text-lg font-bold text-[#0F1111]">{formatINR(product.price)}</span>
                        {product.originalPrice > product.price && (
                          <span className="text-xs font-bold text-[#CC0C39]">({discountPercent}% off)</span>
                        )}
                      </div>
                      {product.isPrime && <PrimeBadge />}
                    </div>

                    <div className="mt-4 space-y-2">
                      <button
                        onClick={() => addToCart(product)}
                        className="w-full bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] text-xs font-semibold py-2 rounded-full"
                      >
                        Add to Cart
                      </button>
                      <button
                        onClick={() => { addToCart(product); setCheckoutStep(1); setActiveModal('checkout'); }}
                        className="w-full bg-[#FFA41C] hover:bg-[#FA8900] text-[#0F1111] text-xs font-semibold py-2 rounded-full"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {showCartDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl">
            <div className="p-4 bg-[#232F3E] text-white flex items-center justify-between">
              <h2 className="text-lg font-bold">Shopping Cart ({cartItemCount})</h2>
              <button onClick={() => setShowCartDrawer(false)} className="text-gray-300 hover:text-white text-xl">
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cart.length === 0 ? (
                <p className="text-center py-16 text-sm text-gray-500">Your Amazon.in Cart is empty.</p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-3 pb-4 border-b items-center">
                    <img src={item.image} alt={item.title} className="w-16 h-16 object-contain bg-gray-50 rounded p-1" />
                    <div className="flex-1">
                      <h4 className="text-xs font-bold text-gray-900 line-clamp-2">{item.title}</h4>
                      <p className="text-sm font-extrabold text-[#B12704] mt-1">{formatINR(item.price * item.quantity)}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <button onClick={() => updateCartQty(item.id, -1)} className="px-2.5 py-0.5 border rounded-full text-xs font-bold">-</button>
                        <span className="text-xs font-bold">{item.quantity}</span>
                        <button onClick={() => updateCartQty(item.id, 1)} className="px-2.5 py-0.5 border rounded-full text-xs font-bold">+</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 bg-gray-50 border-t space-y-3">
                <div className="flex justify-between text-base font-extrabold">
                  <span>Subtotal:</span>
                  <span className="text-[#B12704]">{formatINR(cartSubtotal)}</span>
                </div>
                <button
                  onClick={() => { setShowCartDrawer(false); setCheckoutStep(1); setActiveModal('checkout'); }}
                  className="w-full bg-[#FFD814] hover:bg-[#F7CA00] py-2.5 rounded-full font-bold text-sm"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeModal === 'product' && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-3xl w-full p-6 shadow-2xl relative">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 text-gray-500 text-xl">
              <i className="fas fa-times"></i>
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-lg p-6 flex items-center justify-center">
                <img src={selectedProduct.image} alt={selectedProduct.title} className="max-h-72 object-contain" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{selectedProduct.title}</h2>
                <div className="mt-2"><StarRating rating={selectedProduct.rating} count={selectedProduct.reviewCount} /></div>
                <p className="text-2xl font-extrabold text-[#B12704] mt-3">{formatINR(selectedProduct.price)}</p>
                <p className="text-sm text-gray-700 mt-3">{selectedProduct.description}</p>
                <button
                  onClick={() => { addToCart(selectedProduct); setActiveModal(null); }}
                  className="mt-5 w-full bg-[#FFD814] hover:bg-[#F7CA00] py-2.5 rounded-full font-bold text-sm"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3-Step Checkout: Address & Pincode -> Payment Method -> Finish */}
      {activeModal === 'checkout' && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-xl w-full p-6 shadow-2xl relative">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 text-gray-500 text-xl">
              <i className="fas fa-times"></i>
            </button>
            <h2 className="text-xl font-bold border-b pb-3 mb-4">Amazon.in Checkout (Step {checkoutStep} of 3)</h2>

            {checkoutStep === 1 && (
              <div className="space-y-3 text-sm">
                <h3 className="font-bold text-[#C7511F]">1. Delivery Address & Pincode</h3>
                <input
                  type="text"
                  value={shippingAddress.fullName}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                  placeholder="Full Name"
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  type="text"
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                  placeholder="House / Street / Locality"
                  className="w-full border rounded px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    placeholder="City"
                    className="border rounded px-3 py-2"
                  />
                  <input
                    type="text"
                    maxLength="6"
                    value={shippingAddress.pincode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                    placeholder="6-Digit Pincode"
                    className="border rounded px-3 py-2"
                  />
                </div>
                <button
                  onClick={() => setCheckoutStep(2)}
                  className="w-full bg-[#FFD814] hover:bg-[#F7CA00] py-2.5 rounded-full font-bold mt-2"
                >
                  Continue to Payment Method
                </button>
              </div>
            )}

            {checkoutStep === 2 && (
              <div className="space-y-3 text-sm">
                <h3 className="font-bold text-[#C7511F]">2. Select Payment Method</h3>
                {['UPI (GPay / PhonePe / Paytm)', 'Credit / Debit Card (RuPay / Visa / Mastercard)', 'Cash on Delivery (Pay on Delivery)'].map((method) => (
                  <label key={method} className="flex items-center space-x-3 border rounded-lg p-3 cursor-pointer">
                    <input
                      type="radio"
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                      className="accent-[#FF9900]"
                    />
                    <span className="font-medium">{method}</span>
                  </label>
                ))}
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setCheckoutStep(1)} className="px-4 py-2.5 border rounded-full font-bold text-xs">
                    Back
                  </button>
                  <button
                    onClick={() => setCheckoutStep(3)}
                    className="flex-1 bg-[#FFD814] hover:bg-[#F7CA00] py-2.5 rounded-full font-bold"
                  >
                    Review & Finish
                  </button>
                </div>
              </div>
            )}

            {checkoutStep === 3 && (
              <div className="space-y-4 text-sm">
                <h3 className="font-bold text-[#C7511F]">3. Order Summary & Finish</h3>
                <div className="bg-gray-50 p-3.5 rounded-lg border space-y-1 text-xs">
                  <p className="font-bold">{shippingAddress.fullName} • {shippingAddress.pincode}</p>
                  <p className="text-gray-600">{shippingAddress.street}, {shippingAddress.city}</p>
                  <p className="text-[#007185] font-semibold pt-1">Payment: {paymentMethod}</p>
                </div>
                <div className="flex justify-between text-base font-extrabold text-[#B12704]">
                  <span>Order Total:</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setCheckoutStep(2)} className="px-4 py-2.5 border rounded-full font-bold text-xs">
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className="flex-1 bg-[#FFA41C] hover:bg-[#FA8900] py-3 rounded-full font-bold"
                  >
                    Place Your Order
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeModal === 'orders' && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl relative">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 text-gray-500 text-xl">
              <i className="fas fa-times"></i>
            </button>
            <h2 className="text-xl font-bold mb-4">Your Orders ({orders.length})</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-500">No orders placed yet.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div key={ord.id} className="border rounded-lg p-4 text-xs space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>Order #{ord.id}</span>
                      <span className="text-[#B12704]">{formatINR(ord.total)}</span>
                    </div>
                    <p className="text-gray-500">{ord.date} • {ord.paymentMethod}</p>
                    <p className="text-emerald-700 font-bold">{ord.status}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeModal === 'auth' && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-6 shadow-2xl relative">
            <button onClick={() => setActiveModal(null)} className="absolute top-3 right-3 text-gray-500">
              <i className="fas fa-times"></i>
            </button>
            <h2 className="text-2xl font-normal mb-4">Sign in to Amazon.in</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const chosen = authForm.name.trim() || authForm.email.split('@')[0] || 'Member';
                setUserName(chosen);
                localStorage.setItem('amazon_in_user', chosen);
                setActiveModal(null);
                triggerToast(`Welcome, ${chosen}!`);
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                placeholder="Your Name"
                className="w-full border rounded px-3 py-1.5 text-sm"
              />
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full border rounded px-3 py-1.5 text-sm"
              />
              <button type="submit" className="w-full bg-[#FFD814] hover:bg-[#F7CA00] py-2 rounded-lg text-sm font-bold">
                Continue
              </button>
            </form>
          </div>
        </div>
      )}

      {activeModal === 'location' && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-5 shadow-2xl">
            <h3 className="font-bold text-sm mb-3">Choose delivery pincode</h3>
            <div className="flex space-x-2">
              <input
                type="text"
                maxLength="6"
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value)}
                placeholder="e.g. 500081"
                className="flex-1 border rounded px-3 py-1.5 text-sm"
              />
              <button
                onClick={() => {
                  const loc = `India ${pincodeInput}`;
                  setDeliveryLocation(loc);
                  localStorage.setItem('amazon_in_loc', loc);
                  setActiveModal(null);
                  triggerToast(`Delivery pincode set to ${pincodeInput}`);
                }}
                className="bg-[#FFD814] px-4 py-1.5 rounded-full text-xs font-bold"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-12 bg-[#131921] text-white py-6 text-center text-xs text-gray-400">
        <div className="text-lg font-extrabold text-white mb-1">
          amazon<span className="text-xs font-normal text-[#FF9900]">.in</span>
        </div>
        <p>© 1996-2026, Amazon.in Storefront • Built with React & Supabase</p>
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
