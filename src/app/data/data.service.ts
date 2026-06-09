import { Injectable } from '@angular/core';
import { DEPARTMENTS, IPageableData, IProductData, IUserData, ROLES } from './data';

export interface IDataRequestOptions {
  page: number;
  pageSize: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, unknown>;
  search?: string;
}

export interface IDataOption {
  label: string;
  value: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private readonly users = this.generateUsers(500);
  private readonly products = this.generateProducts(300);

  private readonly firstNames = [
    'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
    'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica'
  ];

  private readonly lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
    'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson'
  ];

  private readonly productNames = [
    'Wireless Headphones', 'Smart Watch', 'Laptop Stand', 'USB-C Hub', 'Mechanical Keyboard',
    'Gaming Mouse', 'Monitor Arm', 'Webcam HD', 'Desk Lamp', 'Ergonomic Chair'
  ];

  private readonly categories = [
    'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty'
  ];

  async getUsers(options: IDataRequestOptions): Promise<IPageableData<IUserData>> {
    return this.delay(this.getPageableData(this.users, options), 300);
  }

  async getProducts(options: IDataRequestOptions): Promise<IPageableData<IProductData>> {
    return this.delay(this.getPageableData(this.products, options), 300);
  }

  async searchUsers(query: string, limit = 10): Promise<IUserData[]> {
    const search = query.trim().toLowerCase();

    if (!search) {
      return [];
    }

    const results = this.users
      .filter(user =>
        user.firstName.toLowerCase().includes(search) ||
        user.lastName.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search)
      )
      .slice(0, limit);

    return this.delay(results, 150);
  }

  async searchProducts(query: string, limit = 10): Promise<IProductData[]> {
    const search = query.trim().toLowerCase();

    if (!search) {
      return [];
    }

    const results = this.products
      .filter(product =>
        product.name.toLowerCase().includes(search) ||
        product.sku.toLowerCase().includes(search)
      )
      .slice(0, limit);

    return this.delay(results, 150);
  }

  async getDepartments(): Promise<string[]> {
    return this.delay([...DEPARTMENTS], 100);
  }

  async getRoles(): Promise<string[]> {
    return this.delay([...ROLES], 100);
  }

  async getStatuses(): Promise<IDataOption[]> {
    return this.delay([
      {label: 'Active', value: 'active'},
      {label: 'Inactive', value: 'inactive'},
      {label: 'Pending', value: 'pending'}
    ], 100);
  }

  private getPageableData<T extends object>(data: T[], options: IDataRequestOptions): IPageableData<T> {
    let filteredData = [...data];

    if (options.search?.trim()) {
      const searchLower = options.search.toLowerCase();
      filteredData = filteredData.filter(item =>
        JSON.stringify(item).toLowerCase().includes(searchLower)
      );
    }

    if (options.sortField) {
      filteredData.sort((a, b) =>
        this.compareValues(this.getFieldValue(a, options.sortField!), this.getFieldValue(b, options.sortField!), options.sortOrder)
      );
    }

    const totalRecords = filteredData.length;
    const totalPages = Math.ceil(totalRecords / options.pageSize);
    const startIndex = (options.page - 1) * options.pageSize;

    return {
      items: filteredData.slice(startIndex, startIndex + options.pageSize),
      totalRecords,
      totalPages,
      currentPage: options.page,
      pageSize: options.pageSize
    };
  }

  private compareValues(a: unknown, b: unknown, sortOrder: 'asc' | 'desc' = 'asc'): number {
    const direction = sortOrder === 'asc' ? 1 : -1;

    if (a == null && b == null) return 0;
    if (a == null) return -1 * direction;
    if (b == null) return 1 * direction;

    if (a instanceof Date && b instanceof Date) {
      return (a.getTime() - b.getTime()) * direction;
    }

    if (typeof a === 'number' && typeof b === 'number') {
      return (a - b) * direction;
    }

    return String(a).localeCompare(String(b)) * direction;
  }

  private getFieldValue<T extends object>(item: T, field: string): unknown {
    return (item as Record<string, unknown>)[field];
  }

  private delay<T>(value: T, ms: number): Promise<T> {
    return new Promise(resolve => {
      setTimeout(() => resolve(value), ms);
    });
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private randomFloat(min: number, max: number): number {
    return Number((Math.random() * (max - min) + min).toFixed(2));
  }

  private randomElement<T>(array: readonly T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private randomDate(start: Date, end: Date): Date {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 11);
  }

  private generateUsers(count: number): IUserData[] {
    return Array.from({length: count}, () => {
      const firstName = this.randomElement(this.firstNames);
      const lastName = this.randomElement(this.lastNames);

      return {
        id: this.generateId(),
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`,
        phone: `+1 (${this.randomInt(200, 999)}) ${this.randomInt(100, 999)}-${this.randomInt(1000, 9999)}`,
        department: this.randomElement(DEPARTMENTS),
        role: this.randomElement(ROLES),
        status: this.randomElement(['active', 'inactive', 'pending'] as const),
        joinDate: this.randomDate(new Date(2018, 0, 1), new Date()),
        salary: this.randomInt(30000, 150000),
        avatar: `https://i.pravatar.cc/150?u=${this.generateId()}`
      };
    });
  }

  private generateProducts(count: number): IProductData[] {
    return Array.from({length: count}, () => ({
      id: this.generateId(),
      name: `${this.randomElement(this.productNames)} ${this.randomElement(['Pro', 'Plus', 'Max', 'Lite', ''])}`.trim(),
      category: this.randomElement(this.categories),
      price: this.randomFloat(9.99, 999.99),
      stock: this.randomInt(0, 500),
      sku: `${String.fromCharCode(65 + this.randomInt(0, 25))}${String.fromCharCode(65 + this.randomInt(0, 25))}-${this.randomInt(10000, 99999)}`,
      description: 'High-quality product with premium features.',
      status: this.randomElement(['available', 'out-of-stock', 'discontinued'] as const),
      createdAt: this.randomDate(new Date(2020, 0, 1), new Date()),
      rating: this.randomFloat(1, 5)
    }));
  }
}
