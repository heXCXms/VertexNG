import {Injectable, inject} from '@angular/core';
import {queryOptions} from '@tanstack/angular-query-experimental';
import {UIAutocompleteOption} from '@angular-signal-form-design-system/design-system-types/interface/UIAutocompleteOption';
import {DataService} from './data.service';
import {IUserData} from './data';

export type AutocompleteDropdownType = 'user' | 'staff';

export interface AutocompleteDropdownDataMap {
  user: IUserData;
  staff: IUserData;
}

export type AutocompleteOptionFor<TType extends AutocompleteDropdownType> =
  UIAutocompleteOption<AutocompleteDropdownDataMap[TType]>;

const autocompleteQueryKeys = {
  all: ['autocomplete-options'] as const,
  search: (type: AutocompleteDropdownType, query: string, limit: number) =>
    [...autocompleteQueryKeys.all, type, query.trim().toLowerCase(), limit] as const
};

@Injectable({
  providedIn: 'root'
})
export class AutocompleteOptionsService {
  private readonly dataService = inject(DataService);

  searchQueryOptions<TType extends AutocompleteDropdownType>(type: TType, query: string, limit = 10) {
    const search = query.trim().toLowerCase();

    return queryOptions({
      queryKey: autocompleteQueryKeys.search(type, search, limit),
      queryFn: () => this.search(type, search, limit),
      enabled: search.length > 0,
      initialData: [] as AutocompleteOptionFor<TType>[],
      staleTime: 30_000
    });
  }

  async search<TType extends AutocompleteDropdownType>(
    type: TType,
    query: string,
    limit = 10
  ): Promise<AutocompleteOptionFor<TType>[]> {
    const users = await this.dataService.searchUsers(query, limit);
    return users.map(user => this.toOption(type, user));
  }

  private toOption<TType extends AutocompleteDropdownType>(
    type: TType,
    user: IUserData
  ): AutocompleteOptionFor<TType> {
    return {
      id: user.id,
      value: type === 'staff' ? user.email : `${user.firstName} ${user.lastName}`,
      data: user,
      disable: user.status === 'inactive'
    } as AutocompleteOptionFor<TType>;
  }
}
