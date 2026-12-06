export interface Provider {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly phoneNumber: string | null;
  readonly description: string | null;
  readonly imageUrl: string | null;
  /** INACTIVE hides the provider's venues and courts from customers. */
  readonly status: 'ACTIVE' | 'INACTIVE';
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ProviderInput {
  readonly id?: string;
  readonly name: string;
  readonly address: string;
  readonly phoneNumber?: string;
  readonly description?: string;
  readonly imageUrl?: string;
}

export interface Category {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CategoryInput {
  readonly id?: string;
  readonly slug?: string;
  readonly name: string;
  readonly description?: string;
}
