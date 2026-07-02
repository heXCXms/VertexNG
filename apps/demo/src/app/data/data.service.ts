import {Injectable} from '@angular/core';
import {queryOptions} from '@tanstack/angular-query-experimental';
import {DEPARTMENTS, IPageableData, IUserData, ROLES} from './data';

export interface IDataRequestOptions {
  page: number;
  pageSize: number;
  sortField?: keyof IUserData;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export type IUserPage = IPageableData<IUserData>;

const USER_COUNT = 500;
const DEFAULT_DELAY_MS = 250;
const SEARCH_DELAY_MS = 150;

const FIRST_NAMES = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica'
] as const;

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson'
] as const;

const USER_STATUSES = ['active', 'inactive', 'pending'] as const;

export const userQueryKeys = {
  all: ['users'] as const,
  list: (options: IDataRequestOptions) => [...userQueryKeys.all, 'list', options] as const,
  search: (query: string, limit: number) => [...userQueryKeys.all, 'search', query.trim().toLowerCase(), limit] as const
};

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private readonly users = createUsers(USER_COUNT);

  usersQueryOptions(options: IDataRequestOptions) {
    return queryOptions({
      queryKey: userQueryKeys.list(normalizeRequestOptions(options)),
      queryFn: () => this.getUsers(options),
      staleTime: 5 * 60_000
    });
  }

  userSearchQueryOptions(query: string, limit = 10) {
    const search = normalizeSearch(query);

    return queryOptions({
      queryKey: userQueryKeys.search(search, limit),
      queryFn: () => this.searchUsers(search, limit),
      enabled: search.length > 0,
      initialData: [] as IUserData[],
      staleTime: 30_000
    });
  }

  async getUsers(options: IDataRequestOptions): Promise<IUserPage> {
    return delay(pageUsers(this.users, normalizeRequestOptions(options)), DEFAULT_DELAY_MS);
  }

  async searchUsers(query: string, limit = 10): Promise<IUserData[]> {
    const search = normalizeSearch(query);

    if (!search) {
      return [];
    }

    return delay(
      this.users
        .filter(user => userMatchesSearch(user, search))
        .slice(0, limit),
      SEARCH_DELAY_MS
    );
  }
}

function normalizeRequestOptions(options: IDataRequestOptions): IDataRequestOptions {
  return {
    page: Math.max(1, options.page),
    pageSize: Math.max(1, options.pageSize),
    sortField: options.sortField,
    sortOrder: options.sortOrder ?? 'asc',
    search: normalizeSearch(options.search ?? '')
  };
}

function pageUsers(users: IUserData[], options: IDataRequestOptions): IUserPage {
  let rows = [...users];

  if (options.search) {
    rows = rows.filter(user => userMatchesSearch(user, options.search!));
  }

  if (options.sortField) {
    rows.sort((a, b) => compareValues(a[options.sortField!], b[options.sortField!], options.sortOrder));
  }

  const totalRecords = rows.length;
  const totalPages = Math.ceil(totalRecords / options.pageSize);
  const startIndex = (options.page - 1) * options.pageSize;

  return {
    items: rows.slice(startIndex, startIndex + options.pageSize),
    totalRecords,
    totalPages,
    currentPage: options.page,
    pageSize: options.pageSize
  };
}

function userMatchesSearch(user: IUserData, query: string): boolean {
  return [
    user.firstName,
    user.lastName,
    user.email,
    user.department,
    user.role,
    user.status
  ].some(value => value.toLowerCase().includes(query));
}

function compareValues(a: unknown, b: unknown, sortOrder: 'asc' | 'desc' = 'asc'): number {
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

function createUsers(count: number): IUserData[] {
  return Array.from({length: count}, (_, index) => {
    const firstName = randomItem(FIRST_NAMES);
    const lastName = randomItem(LAST_NAMES);
    const id = `usr-${String(index + 1).padStart(4, '0')}`;

    return {
      id,
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index + 1}@company.com`,
      phone: `+1 (${randomInt(200, 999)}) ${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
      department: randomItem(DEPARTMENTS),
      role: randomItem(ROLES),
      status: randomItem(USER_STATUSES),
      joinDate: randomDate(new Date(2018, 0, 1), new Date()),
      salary: randomInt(30000, 150000),
      avatar: `https://i.pravatar.cc/150?u=${id}`
    };
  });
}

function normalizeSearch(value: string): string {
  return value.trim().toLowerCase();
}

function delay<T>(value: T, ms: number): Promise<T> {
  return new Promise(resolve => setTimeout(() => resolve(value), ms));
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(array: readonly T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}
