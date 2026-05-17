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
    label: 'Makanan',
    items: [
      { id: 'Makan Pokok', label: 'Makan Pokok' },
      { id: 'Jajan', label: 'Jajan' },
      { id: 'Kopi', label: 'Kopi' },
      { id: 'Delivery', label: 'Delivery' },
      { id: 'Groceries', label: 'Groceries' },
      { id: 'Cemilan', label: 'Cemilan' }
    ]
  },
  {
    id: 'transport',
    label: 'Transportasi',
    items: [
      { id: 'Bensin', label: 'Bensin' },
      { id: 'Parkir', label: 'Parkir' },
      { id: 'Ojol', label: 'Ojol' },
      { id: 'Bus & Kereta', label: 'Bus & Kereta' },
      { id: 'Tol', label: 'Tol' },
      { id: 'Servis Kendaraan', label: 'Servis Kendaraan' }
    ]
  },
  {
    id: 'home',
    label: 'Rumah',
    items: [
      { id: 'Kos / Sewa', label: 'Kos / Sewa' },
      { id: 'Listrik', label: 'Listrik' },
      { id: 'Air', label: 'Air' },
      { id: 'Internet Rumah', label: 'Internet Rumah' },
      { id: 'Perabot', label: 'Perabot' },
      { id: 'Maintenance Rumah', label: 'Maintenance Rumah' }
    ]
  },
  {
    id: 'bills',
    label: 'Tagihan',
    items: [
      { id: 'Pulsa & Data', label: 'Pulsa & Data' },
      { id: 'Subscription', label: 'Subscription' },
      { id: 'Cicilan', label: 'Cicilan' },
      { id: 'Pajak', label: 'Pajak' },
      { id: 'Admin Bank', label: 'Admin Bank' },
      { id: 'Asuransi', label: 'Asuransi' }
    ]
  },
  {
    id: 'fun',
    label: 'Hiburan',
    items: [
      { id: 'Nonton', label: 'Nonton' },
      { id: 'Game', label: 'Game' },
      { id: 'Musik', label: 'Musik' },
      { id: 'Nongkrong', label: 'Nongkrong' },
      { id: 'Date', label: 'Date' },
      { id: 'Event', label: 'Event' }
    ]
  },
  {
    id: 'shopping',
    label: 'Belanja',
    items: [
      { id: 'Pakaian', label: 'Pakaian' },
      { id: 'Skincare', label: 'Skincare' },
      { id: 'Gadget', label: 'Gadget' },
      { id: 'Online Shopping', label: 'Online Shopping' },
      { id: 'Barang Rumah', label: 'Barang Rumah' },
      { id: 'Hadiah Barang', label: 'Hadiah Barang' }
    ]
  },
  {
    id: 'health',
    label: 'Kesehatan',
    items: [
      { id: 'Obat', label: 'Obat' },
      { id: 'Dokter', label: 'Dokter' },
      { id: 'Rumah Sakit', label: 'Rumah Sakit' },
      { id: 'Gym', label: 'Gym' },
      { id: 'Vitamin', label: 'Vitamin' },
      { id: 'Perawatan', label: 'Perawatan' }
    ]
  },
  {
    id: 'education',
    label: 'Pendidikan',
    items: [
      { id: 'Kuliah', label: 'Kuliah' },
      { id: 'Buku', label: 'Buku' },
      { id: 'Kursus', label: 'Kursus' },
      { id: 'Software', label: 'Software' },
      { id: 'Sertifikasi', label: 'Sertifikasi' },
      { id: 'Alat Tulis', label: 'Alat Tulis' }
    ]
  },
  {
    id: 'travel',
    label: 'Travel',
    items: [
      { id: 'Tiket', label: 'Tiket' },
      { id: 'Hotel', label: 'Hotel' },
      { id: 'Wisata', label: 'Wisata' },
      { id: 'Oleh-oleh', label: 'Oleh-oleh' },
      { id: 'Transport Travel', label: 'Transport Travel' }
    ]
  },
  {
    id: 'social',
    label: 'Sosial',
    items: [
      { id: 'Keluarga', label: 'Keluarga' },
      { id: 'Pasangan', label: 'Pasangan' },
      { id: 'Hadiah', label: 'Hadiah' },
      { id: 'Donasi', label: 'Donasi' },
      { id: 'Bunga', label: 'Bunga' }
    ]
  },
  {
    id: 'finance',
    label: 'Finansial',
    items: [
      { id: 'Tabungan', label: 'Tabungan' },
      { id: 'Investasi', label: 'Investasi' },
      { id: 'Dana Darurat', label: 'Dana Darurat' },
      { id: 'Utang', label: 'Utang' },
      { id: 'Fee Transfer', label: 'Fee Transfer' }
    ]
  },
  {
    id: 'lifestyle',
    label: 'Lifestyle',
    items: [
      { id: 'Rokok', label: 'Rokok' },
      { id: 'Barber', label: 'Barber' },
      { id: 'Hobi', label: 'Hobi' },
      { id: 'Seni', label: 'Seni' },
      { id: 'Lainnya', label: 'Lainnya' }
    ]
  }
];

export const EXPENSE_CATEGORIES = EXPENSE_CATEGORY_GROUPS.flatMap((group) => group.items);

export const INCOME_CATEGORIES = [
  { id: 'Gaji', label: 'Gaji' },
  { id: 'Freelance', label: 'Freelance' },
  { id: 'Bisnis', label: 'Bisnis' },
  { id: 'Investasi', label: 'Investasi' },
  { id: 'Bonus', label: 'Bonus' },
  { id: 'Refund', label: 'Refund' },
  { id: 'Hadiah', label: 'Hadiah' },
  { id: 'Lainnya', label: 'Lainnya' }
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
