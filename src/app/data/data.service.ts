import { Injectable, signal } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { IPageableData, IUserData, IProductData, DEPARTMENTS, ROLES } from './data';

export interface IDataRequestOptions {
  page: number;
  pageSize: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
  search?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {

  private usersCache = signal<IUserData[]>([]);
  private productsCache = signal<IProductData[]>([]);

  constructor() {
    this.usersCache.set(this.generateUsers(500));
    this.productsCache.set(this.generateProducts(300));
  }

  // ============================================
  // GENERATORS
  // ============================================

  private firstNames = [
    'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
    'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica'
  ];

  private lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
    'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson'
  ];

  private productNames = [
    'Wireless Headphones', 'Smart Watch', 'Laptop Stand', 'USB-C Hub', 'Mechanical Keyboard',
    'Gaming Mouse', 'Monitor Arm', 'Webcam HD', 'Desk Lamp', 'Ergonomic Chair'
  ];

  private categories = [
    'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty'
  ];

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private randomFloat(min: number, max: number): number {
    return parseFloat((Math.random() * (max - min) + min).toFixed(2));
  }

  private randomElement<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private randomDate(start: Date, end: Date): Date {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 11);
  }

  private generateUsers(count: number): IUserData[] {
    return Array.from({ length: count }, () => {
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
    return Array.from({ length: count }, () => ({
      id: this.generateId(),
      name: `${this.randomElement(this.productNames)} ${this.randomElement(['Pro', 'Plus', 'Max', 'Lite', ''])}`.trim(),
      category: this.randomElement(this.categories),
      price: this.randomFloat(9.99, 999.99),
      stock: this.randomInt(0, 500),
      sku: `${String.fromCharCode(65 + this.randomInt(0, 25))}${String.fromCharCode(65 + this.randomInt(0, 25))}-${this.randomInt(10000, 99999)}`,
      description: `High-quality product with premium features.`,
      status: this.randomElement(['available', 'out-of-stock', 'discontinued'] as const),
      createdAt: this.randomDate(new Date(2020, 0, 1), new Date()),
      rating: this.randomFloat(1, 5)
    }));
  }

  // ============================================
  // DATA METHODS
  // ============================================

  private getPageableData<T>(data: T[], options: IDataRequestOptions): Observable<IPageableData<T>> {
    let filteredData = [...data];

    if (options.search?.trim()) {
      const searchLower = options.search.toLowerCase();
      filteredData = filteredData.filter(item =>
        JSON.stringify(item).toLowerCase().includes(searchLower)
      );
    }

    if (options.sortField) {
      filteredData.sort((a, b) => {
        const aVal = (a as any)[options.sortField!];
        const bVal = (b as any)[options.sortField!];
        if (aVal < bVal) return options.sortOrder === 'asc' ? -1 : 1;
        if (aVal > bVal) return options.sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }

    const totalRecords = filteredData.length;
    const totalPages = Math.ceil(totalRecords / options.pageSize);
    const startIndex = (options.page - 1) * options.pageSize;
    const items = filteredData.slice(startIndex, startIndex + options.pageSize);

    return of({
      items,
      totalRecords,
      totalPages,
      currentPage: options.page,
      pageSize: options.pageSize
    }).pipe(delay(300));
  }

  getUsers(options: IDataRequestOptions): Observable<IPageableData<IUserData>> {
    return this.getPageableData(this.usersCache(), options);
  }

  getProducts(options: IDataRequestOptions): Observable<IPageableData<IProductData>> {
    return this.getPageableData(this.productsCache(), options);
  }

  searchUsers(query: string, limit: number = 10): Observable<IUserData[]> {
    const queryLower = query.toLowerCase();
    const results = this.usersCache()
      .filter(u =>
        u.firstName.toLowerCase().includes(queryLower) ||
        u.lastName.toLowerCase().includes(queryLower) ||
        u.email.toLowerCase().includes(queryLower)
      )
      .slice(0, limit);
    return of(results).pipe(delay(150));
  }

  searchProducts(query: string, limit: number = 10): Observable<IProductData[]> {
    const queryLower = query.toLowerCase();
    const results = this.productsCache()
      .filter(p =>
        p.name.toLowerCase().includes(queryLower) ||
        p.sku.toLowerCase().includes(queryLower)
      )
      .slice(0, limit);
    return of(results).pipe(delay(150));
  }

  getDepartments(): Observable<string[]> {
    return of(DEPARTMENTS).pipe(delay(100));
  }

  getRoles(): Observable<string[]> {
    return of(ROLES).pipe(delay(100));
  }

  getStatuses(): Observable<{ label: string; value: string }[]> {
    return of([
      { label: 'Active', value: 'active' },
      { label: 'Inactive', value: 'inactive' },
      { label: 'Pending', value: 'pending' }
    ]).pipe(delay(100));
  }
}
