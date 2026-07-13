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
    return pageUsers(this.users, normalizeRequestOptions(options));
  }

  async searchUsers(query: string, limit = 10): Promise<IUserData[]> {
    const search = normalizeSearch(query);

    if (!search) {
      return [];
    }

    return this.users
      .filter(user => userMatchesSearch(user, search))
      .slice(0, limit);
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
  const joinDateStart = new Date(2018, 0, 1);
  const joinDateEnd = new Date(2026, 0, 1);

  return Array.from({length: count}, (_, index) => {
    const firstName = itemAt(FIRST_NAMES, index, 7);
    const lastName = itemAt(LAST_NAMES, index, 11);
    const id = `usr-${String(index + 1).padStart(4, '0')}`;
    const areaCode = deterministicInt(index, 200, 999, 13);
    const exchange = deterministicInt(index, 100, 999, 29);
    const lineNumber = deterministicInt(index, 1000, 9999, 47);

    return {
      id,
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index + 1}@company.com`,
      phone: `+1 (${areaCode}) ${exchange}-${lineNumber}`,
      department: itemAt(DEPARTMENTS, index, 3),
      role: itemAt(ROLES, index, 5),
      status: itemAt(USER_STATUSES, index, 2),
      joinDate: deterministicDate(index, joinDateStart, joinDateEnd),
      salary: deterministicInt(index, 30000, 150000, 71),
      avatar: `https://i.pravatar.cc/150?u=${id}`
    };
  });
}

function normalizeSearch(value: string): string {
  return value.trim().toLowerCase();
}

function deterministicInt(index: number, min: number, max: number, salt: number): number {
  const range = max - min + 1;
  const value = ((index + 1) * 9301 + salt * 49297) % range;
  return min + value;
}

function itemAt<T>(array: readonly T[], index: number, multiplier: number): T {
  return array[(index * multiplier + multiplier) % array.length];
}

function deterministicDate(index: number, start: Date, end: Date): Date {
  const duration = end.getTime() - start.getTime();
  const day = 24 * 60 * 60 * 1000;
  const offset = ((index + 1) * 37 * day) % duration;
  return new Date(start.getTime() + offset);
}
