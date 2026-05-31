export interface CategoryItem {
  id: string;
  label: string;
}

export interface CategoryGroup {
  id: string;
  label: string;
  items: CategoryItem[];
}

export const EXPENSE_CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: 'food',
    label: 'Food',
    items: [
      { id: 'Makan Pokok', label: 'Main Meals' },
      { id: 'Jajan', label: 'Snacks' },
      { id: 'Kopi', label: 'Coffee' },
      { id: 'Delivery', label: 'Delivery' },
      { id: 'Groceries', label: 'Groceries' },
      { id: 'Cemilan', label: 'Treats' }
    ]
  },
  {
    id: 'transport',
    label: 'Transport',
    items: [
      { id: 'Bensin', label: 'Fuel' },
      { id: 'Parkir', label: 'Parking' },
      { id: 'Ojol', label: 'Ride-hailing' },
      { id: 'Bus & Kereta', label: 'Bus & Train' },
      { id: 'Tol', label: 'Toll' },
      { id: 'Servis Kendaraan', label: 'Vehicle Service' }
    ]
  },
  {
    id: 'home',
    label: 'Home',
    items: [
      { id: 'Kos / Sewa', label: 'Rent' },
      { id: 'Listrik', label: 'Electricity' },
      { id: 'Air', label: 'Water' },
      { id: 'Internet Rumah', label: 'Home Internet' },
      { id: 'Perabot', label: 'Furniture' },
      { id: 'Maintenance Rumah', label: 'Home Maintenance' }
    ]
  },
  {
    id: 'bills',
    label: 'Bills',
    items: [
      { id: 'Pulsa & Data', label: 'Mobile Data' },
      { id: 'Subscription', label: 'Subscription' },
      { id: 'Cicilan', label: 'Installment' },
      { id: 'Pajak', label: 'Tax' },
      { id: 'Admin Bank', label: 'Bank Fee' },
      { id: 'Asuransi', label: 'Insurance' }
    ]
  },
  {
    id: 'fun',
    label: 'Fun',
    items: [
      { id: 'Nonton', label: 'Movies' },
      { id: 'Game', label: 'Games' },
      { id: 'Musik', label: 'Music' },
      { id: 'Nongkrong', label: 'Hangout' },
      { id: 'Date', label: 'Date' },
      { id: 'Event', label: 'Event' }
    ]
  },
  {
    id: 'shopping',
    label: 'Shopping',
    items: [
      { id: 'Pakaian', label: 'Clothes' },
      { id: 'Skincare', label: 'Skincare' },
      { id: 'Gadget', label: 'Gadget' },
      { id: 'Online Shopping', label: 'Online Shopping' },
      { id: 'Barang Rumah', label: 'Home Goods' },
      { id: 'Hadiah Barang', label: 'Gifts' }
    ]
  },
  {
    id: 'health',
    label: 'Health',
    items: [
      { id: 'Obat', label: 'Medicine' },
      { id: 'Dokter', label: 'Doctor' },
      { id: 'Rumah Sakit', label: 'Hospital' },
      { id: 'Gym', label: 'Gym' },
      { id: 'Vitamin', label: 'Vitamin' },
      { id: 'Perawatan', label: 'Care' }
    ]
  },
  {
    id: 'education',
    label: 'Education',
    items: [
      { id: 'Kuliah', label: 'College' },
      { id: 'Buku', label: 'Books' },
      { id: 'Kursus', label: 'Course' },
      { id: 'Software', label: 'Software' },
      { id: 'Sertifikasi', label: 'Certification' },
      { id: 'Alat Tulis', label: 'Stationery' }
    ]
  },
  {
    id: 'travel',
    label: 'Travel',
    items: [
      { id: 'Tiket', label: 'Tickets' },
      { id: 'Hotel', label: 'Hotel' },
      { id: 'Wisata', label: 'Trip' },
      { id: 'Oleh-oleh', label: 'Souvenirs' },
      { id: 'Transport Travel', label: 'Travel Transport' }
    ]
  },
  {
    id: 'social',
    label: 'Social',
    items: [
      { id: 'Keluarga', label: 'Family' },
      { id: 'Pasangan', label: 'Partner' },
      { id: 'Hadiah', label: 'Gift' },
      { id: 'Donasi', label: 'Donation' },
      { id: 'Bunga', label: 'Flowers' }
    ]
  },
  {
    id: 'finance',
    label: 'Finance',
    items: [
      { id: 'Tabungan', label: 'Savings' },
      { id: 'Investasi', label: 'Investment' },
      { id: 'Dana Darurat', label: 'Emergency Fund' },
      { id: 'Utang', label: 'Debt' },
      { id: 'Fee Transfer', label: 'Transfer Fee' }
    ]
  },
  {
    id: 'lifestyle',
    label: 'Lifestyle',
    items: [
      { id: 'Rokok', label: 'Cigarettes' },
      { id: 'Barber', label: 'Barber' },
      { id: 'Hobi', label: 'Hobby' },
      { id: 'Seni', label: 'Art' },
      { id: 'Lainnya', label: 'Other' }
    ]
  }
];

export const EXPENSE_CATEGORIES = EXPENSE_CATEGORY_GROUPS.flatMap((group) => group.items);

export const INCOME_CATEGORIES = [
  { id: 'Gaji', label: 'Salary' },
  { id: 'Freelance', label: 'Freelance' },
  { id: 'Bisnis', label: 'Business' },
  { id: 'Investasi', label: 'Investment' },
  { id: 'Bonus', label: 'Bonus' },
  { id: 'Refund', label: 'Refund' },
  { id: 'Hadiah', label: 'Gift' },
  { id: 'Lainnya', label: 'Other' }
];

export function getCategoryLabel(category: string): string {
  return EXPENSE_CATEGORIES.find((item) => item.id === category)?.label ||
    INCOME_CATEGORIES.find((item) => item.id === category)?.label ||
    category;
}

export function getCategoryIcon(category: string): string {
  if (category === 'Transfer') return 'TF';

  const label = getCategoryLabel(category);

  return label
    .split(/\s|\//)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('') || 'C';
}