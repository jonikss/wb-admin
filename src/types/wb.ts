// =============================================
// Wildberries API Types (based on OpenAPI specs)
// =============================================

// --- Content API: Card ---

export interface WbPhoto {
  big: string;
  c246x328: string;
  c516x688: string;
  square: string;
  tm: string;
}

export interface WbTag {
  id: number;
  name: string;
  color: string;
}

export interface WbDimensions {
  length: number;
  width: number;
  height: number;
  weightBrutto: number;
  isValid: boolean;
}

export interface WbCharacteristic {
  id: number;
  name?: string;
  value: string[] | number | string;
}

export interface WbSize {
  chrtID: number;
  techSize: string;
  wbSize: string;
  skus: string[];
  price?: number;
}

export interface WbWholesale {
  enabled: boolean;
  quantum: number;
}

export interface WbCard {
  nmID: number;
  imtID: number;
  nmUUID: string;
  subjectID: number;
  subjectName: string;
  vendorCode: string;
  brand: string;
  title: string;
  description: string;
  needKiz: boolean;
  photos: WbPhoto[];
  video: string;
  wholesale: WbWholesale;
  dimensions: WbDimensions;
  characteristics: WbCharacteristic[];
  sizes: WbSize[];
  tags: WbTag[];
  createdAt: string;
  updatedAt: string;
  isDeleted?: boolean;
}

// --- Content API: Requests/Responses ---

export interface CardsListRequest {
  settings: {
    sort?: {
      ascending?: boolean;
    };
    cursor: {
      limit?: number;
      updatedAt?: string;
      nmID?: number;
    };
    filter?: {
      withPhoto?: number;
      textSearch?: string;
      tagIDs?: number[];
      allowedCategoriesOnly?: boolean;
      objectIDs?: number[];
      brands?: string[];
      imtID?: number;
    };
  };
}

export interface CardsListResponse {
  cards: WbCard[];
  cursor: {
    updatedAt: string;
    nmID: number;
    total: number;
  };
}

export interface CardUploadItem {
  subjectID: number;
  variants: CardVariant[];
}

export interface CardVariant {
  vendorCode: string;
  brand?: string;
  title?: string;
  description?: string;
  wholesale?: WbWholesale;
  dimensions?: Omit<WbDimensions, "isValid">;
  sizes?: {
    techSize?: string;
    wbSize?: string;
    price?: number;
    skus?: string[];
  }[];
  characteristics?: {
    id: number;
    value: string[] | number | string;
  }[];
}

export interface CardUpdateItem {
  nmID: number;
  vendorCode: string;
  brand?: string;
  title?: string;
  description?: string;
  dimensions?: Omit<WbDimensions, "isValid">;
  characteristics?: {
    id: number;
    value: string[] | number | string;
  }[];
  sizes: {
    chrtID?: number;
    techSize?: string;
    wbSize?: string;
    price?: number;
    skus?: string[];
  }[];
}

export interface WbContentResponse {
  data: unknown;
  error: boolean;
  errorText: string;
  additionalErrors: Record<string, string> | null;
}

// --- Content API: Directories ---

export interface WbParentCategory {
  name: string;
  id: number;
  isVisible: boolean;
}

export interface WbSubject {
  subjectID: number;
  parentID: number;
  subjectName: string;
  parentName: string;
}

export interface WbCharacteristicMeta {
  charcID: number;
  subjectName: string;
  subjectID: number;
  name: string;
  required: boolean;
  unitName: string;
  maxCount: number;
  popular: boolean;
  charcType: number;
}

export interface WbColor {
  name: string;
  parentName: string;
}

export interface WbCountry {
  id: number;
  name: string;
  fullName: string;
}

// --- Prices API ---

export interface GoodsListItem {
  nmID: number;
  vendorCode: string;
  sizes: {
    sizeID: number;
    price: number;
    discountedPrice: number;
    clubDiscountedPrice: number;
    techSizeName: string;
  }[];
  currencyIsoCode4217: string;
  discount: number;
  clubDiscount: number;
  editableSizePrice: boolean;
}

export interface GoodsListResponse {
  data: {
    listGoods: GoodsListItem[];
  };
  error: boolean;
  errorText: string;
}

export interface PriceUploadItem {
  nmID: number;
  price?: number;
  discount?: number;
}

export interface SizePriceUploadItem {
  nmID: number;
  sizeID: number;
  price: number;
}

// --- Database ---

export interface WbDatabase {
  cards: WbCard[];
  prices: {
    nmID: number;
    discount: number;
    clubDiscount: number;
    currencyIsoCode4217: string;
    editableSizePrice: boolean;
  }[];
  lastNmID: number;
  lastChrtID: number;
  lastImtID: number;
}
