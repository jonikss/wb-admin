import type {
  CardsListRequest,
  CardsListResponse,
  CardUploadItem,
  CardUpdateItem,
  WbContentResponse,
  WbParentCategory,
  WbSubject,
  WbCharacteristicMeta,
  WbColor,
  WbCountry,
  WbTag,
  GoodsListResponse,
  PriceUploadItem,
  SizePriceUploadItem,
} from "@/types/wb";

const CONTENT_URL =
  process.env.NEXT_PUBLIC_WB_API_CONTENT_URL ?? "/api/wb";
const PRICES_URL =
  process.env.NEXT_PUBLIC_WB_API_PRICES_URL ?? "/api/wb";
const TOKEN = process.env.NEXT_PUBLIC_WB_API_TOKEN ?? "test-token";

function headers(): HeadersInit {
  return {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
  };
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { ...headers(), ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`WB API error ${res.status}: ${body}`);
  }
  return res.json();
}

// --- Content API ---

export async function getCardsList(
  params: CardsListRequest
): Promise<CardsListResponse> {
  return request(`${CONTENT_URL}/content/v2/get/cards/list`, {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export async function uploadCards(
  cards: CardUploadItem[]
): Promise<WbContentResponse> {
  return request(`${CONTENT_URL}/content/v2/cards/upload`, {
    method: "POST",
    body: JSON.stringify(cards),
  });
}

export async function updateCards(
  cards: CardUpdateItem[]
): Promise<WbContentResponse> {
  return request(`${CONTENT_URL}/content/v2/cards/update`, {
    method: "POST",
    body: JSON.stringify(cards),
  });
}

export async function deleteCards(
  nmIDs: number[]
): Promise<WbContentResponse> {
  return request(`${CONTENT_URL}/content/v2/cards/delete/trash`, {
    method: "POST",
    body: JSON.stringify({ nmIDs }),
  });
}

// --- Directories ---

export async function getParentCategories(
  locale = "ru"
): Promise<{ data: WbParentCategory[]; error: boolean; errorText: string }> {
  return request(
    `${CONTENT_URL}/content/v2/object/parent/all?locale=${locale}`
  );
}

export async function getSubjects(params?: {
  locale?: string;
  name?: string;
  limit?: number;
  offset?: number;
  parentID?: number;
}): Promise<{ data: WbSubject[]; error: boolean; errorText: string }> {
  const qs = new URLSearchParams();
  if (params?.locale) qs.set("locale", params.locale);
  if (params?.name) qs.set("name", params.name);
  if (params?.limit) qs.set("limit", params.limit.toString());
  if (params?.offset) qs.set("offset", params.offset.toString());
  if (params?.parentID) qs.set("parentID", params.parentID.toString());
  return request(`${CONTENT_URL}/content/v2/object/all?${qs}`);
}

export async function getCharacteristics(
  subjectId: number,
  locale = "ru"
): Promise<{
  data: WbCharacteristicMeta[];
  error: boolean;
  errorText: string;
}> {
  return request(
    `${CONTENT_URL}/content/v2/object/charcs/${subjectId}?locale=${locale}`
  );
}

export async function getColors(
  locale = "ru"
): Promise<{ data: WbColor[]; error: boolean; errorText: string }> {
  return request(
    `${CONTENT_URL}/content/v2/directory/colors?locale=${locale}`
  );
}

export async function getKinds(
  locale = "ru"
): Promise<{ data: string[]; error: boolean; errorText: string }> {
  return request(
    `${CONTENT_URL}/content/v2/directory/kinds?locale=${locale}`
  );
}

export async function getCountries(
  locale = "ru"
): Promise<{ data: WbCountry[]; error: boolean; errorText: string }> {
  return request(
    `${CONTENT_URL}/content/v2/directory/countries?locale=${locale}`
  );
}

export async function getSeasons(
  locale = "ru"
): Promise<{ data: string[]; error: boolean; errorText: string }> {
  return request(
    `${CONTENT_URL}/content/v2/directory/seasons?locale=${locale}`
  );
}

export async function getTags(): Promise<{
  data: WbTag[];
  error: boolean;
  errorText: string;
}> {
  return request(`${CONTENT_URL}/content/v2/tags`);
}

// --- Media API ---

export async function uploadMediaFile(
  nmId: number,
  photoNumber: number,
  file: File
): Promise<WbContentResponse> {
  const formData = new FormData();
  formData.append("uploadfile", file);

  const res = await fetch(`${CONTENT_URL}/content/v3/media/file`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "X-Nm-Id": nmId.toString(),
      "X-Photo-Number": photoNumber.toString(),
    },
    body: formData,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`WB API error ${res.status}: ${body}`);
  }
  return res.json();
}

export async function saveMediaByUrls(
  nmId: number,
  urls: string[]
): Promise<WbContentResponse> {
  return request(`${CONTENT_URL}/content/v3/media/save`, {
    method: "POST",
    body: JSON.stringify({ nmId, data: urls }),
  });
}

// --- Prices API ---

export async function getGoodsWithPrices(params?: {
  limit?: number;
  offset?: number;
  filterNmID?: number;
}): Promise<GoodsListResponse> {
  const qs = new URLSearchParams();
  if (params?.limit) qs.set("limit", params.limit.toString());
  if (params?.offset) qs.set("offset", params.offset.toString());
  if (params?.filterNmID) qs.set("filterNmID", params.filterNmID.toString());
  return request(`${PRICES_URL}/api/v2/list/goods/filter?${qs}`);
}

export async function getGoodsWithPricesByNmIds(
  nmList: number[]
): Promise<GoodsListResponse> {
  return request(`${PRICES_URL}/api/v2/list/goods/filter`, {
    method: "POST",
    body: JSON.stringify({ nmList }),
  });
}

export async function uploadPrices(
  data: PriceUploadItem[]
): Promise<WbContentResponse> {
  return request(`${PRICES_URL}/api/v2/upload/task`, {
    method: "POST",
    body: JSON.stringify({ data }),
  });
}

export async function uploadSizePrices(
  data: SizePriceUploadItem[]
): Promise<WbContentResponse> {
  return request(`${PRICES_URL}/api/v2/upload/task/size`, {
    method: "POST",
    body: JSON.stringify({ data }),
  });
}
