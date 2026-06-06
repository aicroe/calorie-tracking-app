export interface Paginated<T> {
  items: T[];
  totalItems: number;
}

export interface PaginateParams {
  page: number;
  limit: number;
}
