# Backend Architecture

Mock-бэкенд WB API на Next.js API Routes + lowdb. Все эндпоинты зеркалят реальные пути Wildberries API, что позволяет переключаться между моком и продакшеном через env-переменные.

## Стек

- **Next.js 16** App Router — API Routes (`src/app/api/`)
- **lowdb 7** — файловая JSON-база (`data/db.json`)
- **TypeScript** — все типы в `src/types/wb.ts`

## Структура базы данных

Файл `data/db.json`, схема `WbDatabase`:

```
{
  cards: WbCard[]        — карточки товаров
  prices: PriceEntry[]   — метаданные цен по nmID
  lastNmID: number       — автоинкремент ID карточки
  lastChrtID: number     — автоинкремент ID размера
  lastImtID: number      — автоинкремент ID типа
}
```

При первом запуске сидируется 4 товарами (футболка, кроссовки, рюкзак, чехол).

**Ключевой модуль:** `src/lib/db.ts`
- `getDb()` — синглтон, ленивая инициализация, авточтение перед возвратом

## Аутентификация

**Модуль:** `src/lib/wb-auth.ts`

- `checkAuth(request)` — проверяет заголовок `Authorization: Bearer {token}`
- Возвращает `null` при успехе, `401 NextResponse` при ошибке
- Мок принимает любой токен — достаточно наличия `Bearer `

## API Routes

Все роуты в `src/app/api/wb/`, паттерн единый:

1. `checkAuth(request)` → 401 если невалидно
2. Парсинг body/params
3. Валидация входных данных
4. `getDb()` → CRUD по `db.data`
5. `db.write()` для персистенции
6. Ответ: `{ data, error, errorText, additionalErrors }`

### Content API — Карточки

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/content/v2/get/cards/list` | Список карточек с фильтрацией, сортировкой, cursor-пагинацией |
| POST | `/content/v2/cards/upload` | Создание карточек (автогенерация nmID, imtID, chrtID) |
| POST | `/content/v2/cards/update` | Обновление карточек (по nmID, матчинг размеров по chrtID) |
| POST | `/content/v2/cards/delete/trash` | Мягкое удаление (isDeleted: true) |

**Фильтры списка:** `withPhoto`, `textSearch`, `tagIDs`, `objectIDs`, `brands`, `imtID`

### Content API — Справочники

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/content/v2/object/parent/all` | Родительские категории (8 шт.) |
| GET | `/content/v2/object/all` | Предметы (12 шт., фильтр по name/parentID) |
| GET | `/content/v2/object/charcs/[subjectId]` | Характеристики предмета |
| GET | `/content/v2/directory/colors` | Цвета (16 шт.) |
| GET | `/content/v2/directory/kinds` | Виды (4 шт.) |
| GET | `/content/v2/directory/countries` | Страны (10 шт.) |
| GET | `/content/v2/directory/seasons` | Сезоны (6 шт.) |
| GET | `/content/v2/tags` | Теги (6 шт.) |

### Content API — Медиа

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/content/v3/media/file` | Загрузка файла (multipart/form-data) |
| POST | `/content/v3/media/save` | Сохранение/замена фото по URL |

**Загрузка файла:**
- Заголовки: `X-Nm-Id`, `X-Photo-Number`
- Сохраняет в `public/uploads/{nmId}/{photoNumber}.{ext}`
- Поддержка: JPEG, PNG, WebP, GIF, BMP

**Сохранение по URL:**
- Body: `{ nmId: number, data: string[] }`
- Полная замена массива фото (поведение реального WB API)

### Prices API

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/v2/list/goods/filter` | Список товаров с ценами (limit/offset/filterNmID) |
| POST | `/api/v2/list/goods/filter` | Товары по списку nmID |
| POST | `/api/v2/upload/task` | Массовое обновление цен/скидок |
| POST | `/api/v2/upload/task/size` | Обновление цен по размерам |

**Расчёт цен:**
- `discountedPrice = price × (1 - discount/100)`
- `clubDiscountedPrice = discountedPrice × (1 - clubDiscount/100)`

## API-клиент

**Модуль:** `src/lib/wb-client.ts`

Единый клиент для UI, работает как с моком, так и с реальным API:

```
NEXT_PUBLIC_WB_API_CONTENT_URL  → базовый URL Content API (дефолт: /api/wb)
NEXT_PUBLIC_WB_API_PRICES_URL   → базовый URL Prices API (дефолт: /api/wb)
NEXT_PUBLIC_WB_API_TOKEN        → Bearer-токен (дефолт: test-token)
```

**Функции:**
- `getCardsList`, `uploadCards`, `updateCards`, `deleteCards`
- `getParentCategories`, `getSubjects`, `getCharacteristics`
- `getColors`, `getKinds`, `getCountries`, `getSeasons`, `getTags`
- `uploadMediaFile`, `saveMediaByUrls`
- `getGoodsWithPrices`, `getGoodsWithPricesByNmIds`
- `uploadPrices`, `uploadSizePrices`

Все функции используют общий `request<T>()` хелпер с авторизацией, кроме `uploadMediaFile` (multipart требует отдельной обработки заголовков).

## React Hooks

Обёртки над клиентом через TanStack React Query:

| Файл | Хуки |
|------|------|
| `src/hooks/use-cards.ts` | `useCards`, `useCreateCard`, `useUpdateCard`, `useDeleteCards` |
| `src/hooks/use-media.ts` | `useUploadMedia`, `useSaveMediaByUrls` |

Все мутации инвалидируют `queryKey: ["cards"]` при успехе.

## Типы

**Модуль:** `src/types/wb.ts`

Основные модели:
- `WbCard` — карточка (nmID, imtID, vendor, brand, title, photos, sizes, characteristics, dimensions, tags)
- `WbSize` — размер (chrtID, techSize, wbSize, skus[], price)
- `WbPhoto` — фото (5 вариантов URL: big, c246x328, c516x688, square, tm)
- `WbDimensions` — габариты (length, width, height, weightBrutto)
- `WbCharacteristic` — характеристика (id, value)

Запросы/ответы:
- `CardsListRequest/Response` — пагинированный список
- `CardUploadItem`, `CardUpdateItem` — создание/обновление
- `GoodsListItem/Response` — товары с ценами
- `PriceUploadItem`, `SizePriceUploadItem` — загрузка цен
- `WbContentResponse` — универсальный ответ `{ data, error, errorText, additionalErrors }`

## Ключевые детали

- **Мягкое удаление:** `isDeleted: true`, карточки фильтруются из списков, новый imtID при удалении
- **Автоинкремент:** `lastNmID`, `lastChrtID`, `lastImtID` — инкремент перед присвоением
- **Хранение файлов:** `public/uploads/{nmId}/{photoNumber}.{ext}` (gitignored)
- **HTTP коды:** 200 (ок), 400 (валидация), 401 (авторизация), 404 (не найдено)
