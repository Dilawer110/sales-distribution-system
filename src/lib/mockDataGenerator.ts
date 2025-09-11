// Mock Data Generator for Testing
// Generates comprehensive dummy data for all system entities

export interface MockCustomer {
  id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  route_id: string | null
  route_name?: string
  master_route: string | null
  channel: string | null
  sub_channel: string | null
  order_booker_name: string | null
  supplyman_name: string | null
  customer_class: string | null
  credit_limit: number
  payout_amount: number
  arrears_amount: number
  customer_type: string | null
  customer_status: string | null
  discount_percentage: number
  group_a: string | null
  group_b: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MockProduct {
  id: string
  name: string
  sku: string
  description: string | null
  category: string
  unit_price: number
  cost_price: number
  unit_of_measure: string
  stock_quantity: number
  reorder_level: number
  supplier_id: string | null
  supplier_name?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MockRoute {
  id: string
  name: string
  description: string | null
  master_route_id: string | null
  master_route_name?: string
  order_booker_id: string | null
  order_booker_name?: string
  salesman_id: string | null
  salesman_name?: string
  customer_count: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MockMasterRoute {
  id: string
  name: string
  description: string | null
  region: string
  total_routes: number
  total_customers: number
  manager_id: string | null
  manager_name?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MockTransaction {
  id: string
  order_number: string
  customer_id: string
  customer_name: string
  product_id: string
  product_name: string
  route_id: string | null
  route_name?: string
  order_booker_id: string | null
  order_booker_name?: string
  salesman_id: string | null
  salesman_name?: string
  quantity: number
  unit_price: number
  total_amount: number
  discount_amount: number
  tax_amount: number
  final_amount: number
  order_date: string
  delivery_date: string | null
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue'
  created_at: string
}

export interface MockUser {
  id: string
  full_name: string
  email: string
  role: 'admin' | 'recovery_officer' | 'kpo' | 'manager' | 'order_booker' | 'deliveryman'
  phone: string | null
  address: string | null
  is_active: boolean
  created_at: string
}

// Helper functions for generating realistic data
const getRandomElement = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)]
}

const getRandomNumber = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

const getRandomFloat = (min: number, max: number, decimals: number = 2): number => {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals))
}

const generateRandomDate = (startDate: Date, endDate: Date): string => {
  const start = startDate.getTime()
  const end = endDate.getTime()
  const randomTime = start + Math.random() * (end - start)
  return new Date(randomTime).toISOString()
}

// Data arrays for realistic generation
const companyNames = [
  'ABC Electronics', 'XYZ Trading', 'Tech Solutions', 'Metro Mart', 'City Store', 'Prime Retailers',
  'Global Traders', 'Smart Electronics', 'Digital World', 'Modern Store', 'Super Market', 'Quick Shop',
  'Elite Electronics', 'Mega Store', 'Fast Track', 'Golden Traders', 'Silver Electronics', 'Diamond Store',
  'Platinum Mart', 'Crystal Electronics', 'Royal Traders', 'Imperial Store', 'Supreme Electronics', 'Ultimate Mart',
  'Perfect Store', 'Excellent Traders', 'Quality Electronics', 'Premium Store', 'Luxury Mart', 'Deluxe Electronics',
  'Grand Store', 'Majestic Traders', 'Noble Electronics', 'Elite Store', 'Superior Mart', 'Advanced Electronics',
  'Progressive Store', 'Dynamic Traders', 'Innovative Electronics', 'Creative Store', 'Unique Mart', 'Special Electronics',
  'Exclusive Store', 'Select Traders', 'Choice Electronics', 'Preferred Store', 'Trusted Mart', 'Reliable Electronics',
  'Secure Store', 'Safe Traders', 'Protected Electronics', 'Guaranteed Store', 'Assured Mart', 'Certified Electronics',
  'Verified Store', 'Authentic Traders', 'Genuine Electronics', 'Original Store', 'Pure Mart', 'Clean Electronics',
  'Fresh Store', 'New Traders', 'Modern Electronics', 'Updated Store', 'Current Mart', 'Latest Electronics',
  'Recent Store', 'Today Traders', 'Now Electronics', 'Present Store', 'Active Mart', 'Live Electronics',
  'Online Store', 'Digital Traders', 'Virtual Electronics', 'Cyber Store', 'Net Mart', 'Web Electronics',
  'Internet Store', 'Cloud Traders', 'Smart Electronics Hub', 'Tech Mart Plus', 'Digital Store Pro', 'Cyber Traders Max',
  'Virtual Store Elite', 'Online Mart Supreme', 'Web Electronics Premium', 'Net Store Deluxe', 'Cloud Mart Royal',
  'Smart Traders Imperial', 'Tech Store Majestic', 'Digital Mart Noble', 'Cyber Electronics Grand', 'Virtual Traders Perfect',
  'Online Store Excellent', 'Web Mart Quality', 'Net Electronics Premium', 'Cloud Store Luxury', 'Smart Mart Deluxe',
  'Tech Traders Grand', 'Digital Electronics Majestic', 'Cyber Store Noble', 'Virtual Mart Elite', 'Online Electronics Superior',
  'Web Store Advanced', 'Net Mart Progressive', 'Cloud Electronics Dynamic', 'Smart Store Innovative', 'Tech Mart Creative',
  'Digital Traders Unique', 'Cyber Electronics Special', 'Virtual Store Exclusive', 'Online Mart Select', 'Web Electronics Choice'
]

const firstNames = [
  'Ahmed', 'Ali', 'Hassan', 'Muhammad', 'Omar', 'Usman', 'Bilal', 'Tariq', 'Imran', 'Shahid',
  'Fatima', 'Aisha', 'Zainab', 'Khadija', 'Maryam', 'Sara', 'Amna', 'Hira', 'Sana', 'Nida',
  'Abdul', 'Rashid', 'Khalid', 'Nasir', 'Salman', 'Faisal', 'Adnan', 'Waqas', 'Asif', 'Naveed',
  'Ayesha', 'Rabia', 'Sadia', 'Farah', 'Nadia', 'Samina', 'Rubina', 'Shazia', 'Nasreen', 'Shahnaz'
]

const lastNames = [
  'Khan', 'Ali', 'Ahmed', 'Hassan', 'Sheikh', 'Malik', 'Chaudhry', 'Butt', 'Awan', 'Qureshi',
  'Shah', 'Hussain', 'Raza', 'Siddiqui', 'Ansari', 'Baig', 'Mirza', 'Dar', 'Lone', 'Wani',
  'Mughal', 'Rajput', 'Jatt', 'Gujjar', 'Arain', 'Khattak', 'Durrani', 'Afridi', 'Yousafzai', 'Marwat'
]

const cities = [
  'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta',
  'Sialkot', 'Gujranwala', 'Sargodha', 'Bahawalpur', 'Sukkur', 'Larkana', 'Hyderabad', 'Mardan'
]

const areas = [
  'Model Town', 'Gulberg', 'DHA', 'Cantt', 'Johar Town', 'Faisal Town', 'Allama Iqbal Town',
  'Garden Town', 'Shadman', 'Samanabad', 'Township', 'Wapda Town', 'Valencia Town', 'Eden City',
  'Bahria Town', 'EME Society', 'PIA Society', 'Muslim Town', 'Ichhra', 'Anarkali', 'Mall Road',
  'Liberty Market', 'MM Alam Road', 'Main Boulevard', 'Canal Road', 'Jail Road', 'Ferozpur Road'
]

const channels = ['Retail', 'Wholesale', 'Modern Trade', 'Key Accounts', 'HORECA']
const subChannels = [
  'General Store', 'Kiryana Store', 'Medical Store', 'Pan Shop', 'Kiosk',
  'Self Service Store', 'Super Market', 'Bakery', 'Petromart', 'Restaurant'
]
const customerClasses = ['A', 'B', 'C', 'D']
const customerTypes = ['Corporate', 'SME', 'Individual', 'Government']
const customerStatuses = ['Active', 'Inactive', 'Pending', 'Suspended', 'Blacklisted']

const productCategories = [
  'Electronics', 'Home Appliances', 'Mobile Phones', 'Computers', 'Audio/Video',
  'Kitchen Appliances', 'Personal Care', 'Health & Beauty', 'Sports & Fitness', 'Automotive'
]

const productNames = {
  'Electronics': ['LED TV', 'Smart TV', 'Gaming Console', 'Sound System', 'Home Theater', 'DVD Player', 'Bluetooth Speaker'],
  'Home Appliances': ['Refrigerator', 'Washing Machine', 'Air Conditioner', 'Microwave Oven', 'Vacuum Cleaner', 'Iron', 'Fan'],
  'Mobile Phones': ['Smartphone', 'Feature Phone', 'Phone Case', 'Screen Protector', 'Charger', 'Power Bank', 'Earphones'],
  'Computers': ['Laptop', 'Desktop PC', 'Monitor', 'Keyboard', 'Mouse', 'Printer', 'Scanner'],
  'Audio/Video': ['Headphones', 'Speakers', 'Camera', 'Camcorder', 'Tripod', 'Memory Card', 'USB Drive'],
  'Kitchen Appliances': ['Blender', 'Toaster', 'Coffee Maker', 'Rice Cooker', 'Food Processor', 'Juicer', 'Kettle'],
  'Personal Care': ['Hair Dryer', 'Trimmer', 'Shaver', 'Straightener', 'Curler', 'Massager', 'Scale'],
  'Health & Beauty': ['Blood Pressure Monitor', 'Thermometer', 'Nebulizer', 'Weighing Scale', 'Fitness Tracker', 'Pulse Oximeter'],
  'Sports & Fitness': ['Treadmill', 'Exercise Bike', 'Dumbbells', 'Yoga Mat', 'Resistance Bands', 'Jump Rope'],
  'Automotive': ['Car Charger', 'GPS Navigator', 'Dash Camera', 'Car Audio', 'Tire Pressure Monitor', 'Jump Starter']
}

const unitOfMeasures = ['pcs', 'kg', 'ltr', 'box', 'pack', 'set', 'pair', 'dozen']
const orderStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
const paymentStatuses = ['pending', 'partial', 'paid', 'overdue']

// Generate 100 Customers
export const generateMockCustomers = (): MockCustomer[] => {
  const customers: MockCustomer[] = []
  
  for (let i = 1; i <= 100; i++) {
    const firstName = getRandomElement(firstNames)
    const lastName = getRandomElement(lastNames)
    const companyName = getRandomElement(companyNames)
    const city = getRandomElement(cities)
    const area = getRandomElement(areas)
    const channel = getRandomElement(channels)
    const subChannel = getRandomElement(subChannels)
    const customerClass = getRandomElement(customerClasses)
    const customerType = getRandomElement(customerTypes)
    const customerStatus = getRandomElement(customerStatuses)
    
    customers.push({
      id: i.toString(),
      name: `${companyName} ${i <= 50 ? 'Ltd' : i <= 75 ? 'Pvt Ltd' : 'Co'}`,
      email: `${companyName.toLowerCase().replace(/\s+/g, '')}${i}@example.com`,
      phone: `+92-30${getRandomNumber(0, 9)}-${getRandomNumber(1000000, 9999999)}`,
      address: `${getRandomNumber(1, 999)} ${area}, ${city}`,
      route_id: getRandomNumber(1, 20).toString(),
      route_name: `Route ${String.fromCharCode(65 + (i % 20))} - ${area}`,
      master_route: `${city} Region`,
      channel,
      sub_channel: subChannel,
      order_booker_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      supplyman_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      customer_class: customerClass,
      credit_limit: getRandomNumber(50000, 1000000),
      payout_amount: Math.random() > 0.7 ? getRandomNumber(0, 10000) : 0,
      arrears_amount: Math.random() > 0.8 ? getRandomNumber(0, 5000) : 0,
      customer_type: customerType,
      customer_status: customerStatus,
      discount_percentage: getRandomFloat(0, 15, 1),
      group_a: getRandomElement(productCategories),
      group_b: getRandomElement(['Premium', 'Standard', 'Basic', 'VIP']),
      is_active: Math.random() > 0.1,
      created_at: generateRandomDate(new Date('2023-01-01'), new Date('2024-12-31')),
      updated_at: generateRandomDate(new Date('2024-01-01'), new Date())
    })
  }
  
  return customers
}

// Generate 10+ Products
export const generateMockProducts = (): MockProduct[] => {
  const products: MockProduct[] = []
  let productId = 1
  
  Object.entries(productNames).forEach(([category, names]) => {
    names.forEach((name, index) => {
      const costPrice = getRandomNumber(1000, 50000)
      const unitPrice = Math.round(costPrice * getRandomFloat(1.2, 2.5))
      
      products.push({
        id: productId.toString(),
        name: `${name} ${getRandomElement(['Pro', 'Max', 'Plus', 'Elite', 'Premium', 'Standard'])}`,
        sku: `${category.substring(0, 3).toUpperCase()}-${productId.toString().padStart(3, '0')}`,
        description: `High-quality ${name.toLowerCase()} with advanced features and reliable performance`,
        category,
        unit_price: unitPrice,
        cost_price: costPrice,
        unit_of_measure: getRandomElement(unitOfMeasures),
        stock_quantity: getRandomNumber(0, 500),
        reorder_level: getRandomNumber(10, 50),
        supplier_id: getRandomNumber(1, 10).toString(),
        supplier_name: `${getRandomElement(companyNames)} Suppliers`,
        is_active: Math.random() > 0.05,
        created_at: generateRandomDate(new Date('2023-01-01'), new Date('2024-06-30')),
        updated_at: generateRandomDate(new Date('2024-01-01'), new Date())
      })
      
      productId++
    })
  })
  
  return products.slice(0, 50) // Return first 50 products
}

// Generate Routes
export const generateMockRoutes = (): MockRoute[] => {
  const routes: MockRoute[] = []
  
  for (let i = 1; i <= 20; i++) {
    const area = getRandomElement(areas)
    const city = getRandomElement(cities)
    
    routes.push({
      id: i.toString(),
      name: `Route ${String.fromCharCode(65 + (i - 1))} - ${area}`,
      description: `Covers ${area} area in ${city} with residential and commercial customers`,
      master_route_id: Math.ceil(i / 4).toString(),
      master_route_name: `${city} Region`,
      order_booker_id: getRandomNumber(1, 10).toString(),
      order_booker_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      salesman_id: getRandomNumber(1, 15).toString(),
      salesman_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      customer_count: getRandomNumber(3, 8),
      is_active: Math.random() > 0.05,
      created_at: generateRandomDate(new Date('2023-01-01'), new Date('2024-01-31')),
      updated_at: generateRandomDate(new Date('2024-01-01'), new Date())
    })
  }
  
  return routes
}

// Generate Master Routes
export const generateMockMasterRoutes = (): MockMasterRoute[] => {
  const masterRoutes: MockMasterRoute[] = []
  const regions = ['Lahore Region', 'Karachi Region', 'Islamabad Region', 'Rawalpindi Region', 'Faisalabad Region']
  
  regions.forEach((region, index) => {
    masterRoutes.push({
      id: (index + 1).toString(),
      name: region,
      description: `Complete coverage of ${region.split(' ')[0]} metropolitan area including all major commercial and residential zones`,
      region: region.split(' ')[0],
      total_routes: getRandomNumber(3, 6),
      total_customers: getRandomNumber(15, 25),
      manager_id: (index + 1).toString(),
      manager_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      is_active: true,
      created_at: generateRandomDate(new Date('2023-01-01'), new Date('2023-12-31')),
      updated_at: generateRandomDate(new Date('2024-01-01'), new Date())
    })
  })
  
  return masterRoutes
}

// Generate Users (Order Bookers, Salesmen, etc.)
export const generateMockUsers = (): MockUser[] => {
  const users: MockUser[] = []
  const roles: Array<'admin' | 'sales_rep' | 'operator' | 'manager' | 'order_booker' | 'salesman'> = 
    ['admin', 'sales_rep', 'operator', 'manager', 'order_booker', 'salesman']
  
  // Generate admin users
  for (let i = 1; i <= 2; i++) {
    users.push({
      id: i.toString(),
      full_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      email: `admin${i}@company.com`,
      role: 'admin',
      phone: `+92-30${getRandomNumber(0, 9)}-${getRandomNumber(1000000, 9999999)}`,
      address: `${getRandomNumber(1, 999)} ${getRandomElement(areas)}, ${getRandomElement(cities)}`,
      is_active: true,
      created_at: generateRandomDate(new Date('2023-01-01'), new Date('2023-06-30'))
    })
  }
  
  // Generate managers
  for (let i = 3; i <= 7; i++) {
    users.push({
      id: i.toString(),
      full_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      email: `manager${i-2}@company.com`,
      role: 'manager',
      phone: `+92-30${getRandomNumber(0, 9)}-${getRandomNumber(1000000, 9999999)}`,
      address: `${getRandomNumber(1, 999)} ${getRandomElement(areas)}, ${getRandomElement(cities)}`,
      is_active: Math.random() > 0.1,
      created_at: generateRandomDate(new Date('2023-01-01'), new Date('2023-12-31'))
    })
  }
  
  // Generate order bookers
  for (let i = 8; i <= 17; i++) {
    users.push({
      id: i.toString(),
      full_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      email: `orderbooker${i-7}@company.com`,
      role: 'order_booker',
      phone: `+92-30${getRandomNumber(0, 9)}-${getRandomNumber(1000000, 9999999)}`,
      address: `${getRandomNumber(1, 999)} ${getRandomElement(areas)}, ${getRandomElement(cities)}`,
      is_active: Math.random() > 0.05,
      created_at: generateRandomDate(new Date('2023-01-01'), new Date('2024-06-30'))
    })
  }
  
  // Generate salesmen
  for (let i = 18; i <= 32; i++) {
    users.push({
      id: i.toString(),
      full_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      email: `deliveryman${i-17}@company.com`,
      role: 'deliveryman',
      phone: `+92-30${getRandomNumber(0, 9)}-${getRandomNumber(1000000, 9999999)}`,
      address: `${getRandomNumber(1, 999)} ${getRandomElement(areas)}, ${getRandomElement(cities)}`,
      is_active: Math.random() > 0.05,
      created_at: generateRandomDate(new Date('2023-01-01'), new Date('2024-06-30'))
    })
  }
  
  // Generate other roles
  for (let i = 33; i <= 40; i++) {
    const role = getRandomElement(['recovery_officer', 'kpo'])
    users.push({
      id: i.toString(),
      full_name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
      email: `${role}${i-32}@company.com`,
      role: role as any,
      phone: `+92-30${getRandomNumber(0, 9)}-${getRandomNumber(1000000, 9999999)}`,
      address: `${getRandomNumber(1, 999)} ${getRandomElement(areas)}, ${getRandomElement(cities)}`,
      is_active: Math.random() > 0.1,
      created_at: generateRandomDate(new Date('2023-01-01'), new Date('2024-06-30'))
    })
  }
  
  return users
}

// Generate Transactions (Sales Orders)
export const generateMockTransactions = (customers: MockCustomer[], products: MockProduct[], routes: MockRoute[]): MockTransaction[] => {
  const transactions: MockTransaction[] = []
  
  for (let i = 1; i <= 500; i++) {
    const customer = getRandomElement(customers)
    const product = getRandomElement(products)
    const route = routes.find(r => r.id === customer.route_id) || getRandomElement(routes)
    const quantity = getRandomNumber(1, 20)
    const unitPrice = product.unit_price
    const totalAmount = quantity * unitPrice
    const discountAmount = Math.round(totalAmount * (customer.discount_percentage / 100))
    const taxAmount = Math.round((totalAmount - discountAmount) * 0.16) // 16% tax
    const finalAmount = totalAmount - discountAmount + taxAmount - (customer.payout_amount || 0) + (customer.arrears_amount || 0)
    
    const orderDate = generateRandomDate(new Date('2024-01-01'), new Date())
    const deliveryDate = Math.random() > 0.3 ? 
      generateRandomDate(new Date(orderDate), new Date(new Date(orderDate).getTime() + 7 * 24 * 60 * 60 * 1000)) : 
      null
    
    transactions.push({
      id: i.toString(),
      order_number: `SO-${new Date(orderDate).getFullYear()}-${i.toString().padStart(4, '0')}`,
      customer_id: customer.id,
      customer_name: customer.name,
      product_id: product.id,
      product_name: product.name,
      route_id: route.id,
      route_name: route.name,
      order_booker_id: route.order_booker_id,
      order_booker_name: route.order_booker_name,
      salesman_id: route.salesman_id,
      salesman_name: route.salesman_name,
      quantity,
      unit_price: unitPrice,
      total_amount: totalAmount,
      discount_amount: discountAmount,
      tax_amount: taxAmount,
      final_amount: Math.max(finalAmount, 0),
      order_date: orderDate,
      delivery_date: deliveryDate,
      status: getRandomElement(orderStatuses) as 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled',
      payment_status: getRandomElement(paymentStatuses) as 'pending' | 'partial' | 'paid' | 'overdue',
      created_at: orderDate
    })
  }
  
  return transactions
}

// Generate all mock data
export const generateAllMockData = () => {
  const customers = generateMockCustomers()
  const products = generateMockProducts()
  const routes = generateMockRoutes()
  const masterRoutes = generateMockMasterRoutes()
  const users = generateMockUsers()
  const transactions = generateMockTransactions(customers, products, routes)
  
  return {
    customers,
    products,
    routes,
    masterRoutes,
    users,
    transactions,
    summary: {
      totalCustomers: customers.length,
      totalProducts: products.length,
      totalRoutes: routes.length,
      totalMasterRoutes: masterRoutes.length,
      totalUsers: users.length,
      totalTransactions: transactions.length,
      totalRevenue: transactions.reduce((sum, t) => sum + t.final_amount, 0),
      totalQuantity: transactions.reduce((sum, t) => sum + t.quantity, 0)
    }
  }
}

// Export individual generators for specific use cases
export default {
  generateMockCustomers,
  generateMockProducts,
  generateMockRoutes,
  generateMockMasterRoutes,
  generateMockUsers,
  generateMockTransactions,
  generateAllMockData
}