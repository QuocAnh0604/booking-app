export interface PaginatedResponse<T> {
  readonly items: readonly T[];
  readonly total: number;
  readonly page: number;
  readonly limit: number;
}

export interface MessageResponse {
  readonly message: string;
}

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}
