export interface IPageableData<T> {
  items: T[];
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface IFakeData {
  id: string;
  name: string;
  other: string;
}

export interface IUserData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  status: 'active' | 'inactive' | 'pending';
  joinDate: Date;
  salary: number;
  avatar?: string;
}

export interface IProductData {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sku: string;
  description: string;
  status: 'available' | 'out-of-stock' | 'discontinued';
  createdAt: Date;
  rating: number;
}

export const DEPARTMENTS = [
  'Engineering', 'Marketing', 'Sales', 'HR', 'Finance',
  'Operations', 'Design', 'Product', 'Support', 'Legal'
];

export const ROLES = [
  'Manager', 'Senior', 'Junior', 'Lead', 'Director',
  'Intern', 'Specialist', 'Analyst', 'Coordinator'
];

export const fakeData: IFakeData[] = Array.from({ length: 100 }, (_, i) => ({
  id: (i + 1).toString(),
  name: `User ${i + 1}`,
  other: `Description ${i + 1}`
}));
