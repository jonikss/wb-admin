import { JSONFilePreset } from "lowdb/node";
import { mkdirSync } from "fs";
import type { WbDatabase, WbCard } from "@/types/wb";

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function generateBarcode(): string {
  let barcode = "";
  for (let i = 0; i < 13; i++) {
    barcode += Math.floor(Math.random() * 10).toString();
  }
  return barcode;
}

const now = new Date().toISOString();

const seedCards: WbCard[] = [
  {
    nmID: 100001,
    imtID: 300001,
    nmUUID: generateUUID(),
    subjectID: 2032,
    subjectName: "Футболки",
    vendorCode: "TSH-001",
    brand: "TestBrand",
    title: "Футболка мужская хлопок",
    description:
      "Мужская футболка из 100% хлопка. Классический крой, круглый вырез.",
    needKiz: false,
    photos: [
      {
        big: "https://basket-10.wbbasket.ru/vol1592/part159206/159206280/images/big/1.webp",
        c246x328:
          "https://basket-10.wbbasket.ru/vol1592/part159206/159206280/images/c246x328/1.webp",
        c516x688:
          "https://basket-10.wbbasket.ru/vol1592/part159206/159206280/images/c516x688/1.webp",
        square:
          "https://basket-10.wbbasket.ru/vol1592/part159206/159206280/images/square/1.webp",
        tm: "https://basket-10.wbbasket.ru/vol1592/part159206/159206280/images/tm/1.webp",
      },
    ],
    video: "",
    wholesale: { enabled: false, quantum: 0 },
    dimensions: {
      length: 35,
      width: 25,
      height: 2,
      weightBrutto: 0.2,
      isValid: true,
    },
    characteristics: [
      { id: 14177449, name: "Цвет", value: ["белый"] },
      { id: 14177450, name: "Состав", value: ["хлопок 100%"] },
    ],
    sizes: [
      {
        chrtID: 200001,
        techSize: "S",
        wbSize: "44",
        skus: [generateBarcode()],
      },
      {
        chrtID: 200002,
        techSize: "M",
        wbSize: "46",
        skus: [generateBarcode()],
      },
      {
        chrtID: 200003,
        techSize: "L",
        wbSize: "48",
        skus: [generateBarcode()],
      },
    ],
    tags: [{ id: 1, name: "Новинка", color: "DEF1DD" }],
    createdAt: "2025-01-15T10:00:00Z",
    updatedAt: now,
  },
  {
    nmID: 100002,
    imtID: 300002,
    nmUUID: generateUUID(),
    subjectID: 5765,
    subjectName: "Кроссовки",
    vendorCode: "SNK-002",
    brand: "TestBrand",
    title: "Кроссовки мужские беговые",
    description: "Лёгкие беговые кроссовки с амортизацией. Дышащий верх.",
    needKiz: true,
    photos: [
      {
        big: "https://basket-10.wbbasket.ru/vol1593/part159301/159301100/images/big/1.webp",
        c246x328:
          "https://basket-10.wbbasket.ru/vol1593/part159301/159301100/images/c246x328/1.webp",
        c516x688:
          "https://basket-10.wbbasket.ru/vol1593/part159301/159301100/images/c516x688/1.webp",
        square:
          "https://basket-10.wbbasket.ru/vol1593/part159301/159301100/images/square/1.webp",
        tm: "https://basket-10.wbbasket.ru/vol1593/part159301/159301100/images/tm/1.webp",
      },
    ],
    video: "",
    wholesale: { enabled: false, quantum: 0 },
    dimensions: {
      length: 35,
      width: 22,
      height: 14,
      weightBrutto: 0.8,
      isValid: true,
    },
    characteristics: [
      { id: 14177449, name: "Цвет", value: ["черный"] },
      { id: 14177450, name: "Состав", value: ["текстиль", "резина"] },
      { id: 50, name: "Пол", value: ["Мужской"] },
    ],
    sizes: [
      {
        chrtID: 200004,
        techSize: "41",
        wbSize: "41",
        skus: [generateBarcode()],
      },
      {
        chrtID: 200005,
        techSize: "42",
        wbSize: "42",
        skus: [generateBarcode()],
      },
      {
        chrtID: 200006,
        techSize: "43",
        wbSize: "43",
        skus: [generateBarcode()],
      },
    ],
    tags: [],
    createdAt: "2025-02-01T12:00:00Z",
    updatedAt: now,
  },
  {
    nmID: 100003,
    imtID: 300003,
    nmUUID: generateUUID(),
    subjectID: 6621,
    subjectName: "Рюкзаки",
    vendorCode: "BAG-003",
    brand: "UrbanPack",
    title: "Рюкзак городской",
    description:
      "Городской рюкзак с отделением для ноутбука 15.6 дюймов. Водоотталкивающая ткань.",
    needKiz: false,
    photos: [
      {
        big: "https://basket-10.wbbasket.ru/vol1594/part159402/159402200/images/big/1.webp",
        c246x328:
          "https://basket-10.wbbasket.ru/vol1594/part159402/159402200/images/c246x328/1.webp",
        c516x688:
          "https://basket-10.wbbasket.ru/vol1594/part159402/159402200/images/c516x688/1.webp",
        square:
          "https://basket-10.wbbasket.ru/vol1594/part159402/159402200/images/square/1.webp",
        tm: "https://basket-10.wbbasket.ru/vol1594/part159402/159402200/images/tm/1.webp",
      },
    ],
    video: "",
    wholesale: { enabled: false, quantum: 0 },
    dimensions: {
      length: 45,
      width: 30,
      height: 15,
      weightBrutto: 0.6,
      isValid: true,
    },
    characteristics: [
      { id: 14177449, name: "Цвет", value: ["серый"] },
      { id: 14177450, name: "Состав", value: ["полиэстер 100%"] },
    ],
    sizes: [
      {
        chrtID: 200007,
        techSize: "0",
        wbSize: "",
        skus: [generateBarcode()],
      },
    ],
    tags: [{ id: 2, name: "Хит продаж", color: "FEE0E0" }],
    createdAt: "2025-03-01T08:30:00Z",
    updatedAt: now,
  },
  {
    nmID: 100004,
    imtID: 300004,
    nmUUID: generateUUID(),
    subjectID: 4853,
    subjectName: "Чехлы для смартфонов",
    vendorCode: "CSE-004",
    brand: "PhoneGuard",
    title: "Чехол для iPhone силиконовый",
    description:
      "Прозрачный силиконовый чехол с защитой камеры. Противоударный.",
    needKiz: false,
    photos: [],
    video: "",
    wholesale: { enabled: true, quantum: 10 },
    dimensions: {
      length: 16,
      width: 8,
      height: 1,
      weightBrutto: 0.03,
      isValid: true,
    },
    characteristics: [
      { id: 14177449, name: "Цвет", value: ["прозрачный"] },
      { id: 14177450, name: "Состав", value: ["силикон"] },
    ],
    sizes: [
      {
        chrtID: 200008,
        techSize: "0",
        wbSize: "",
        skus: [generateBarcode()],
      },
    ],
    tags: [],
    createdAt: "2025-03-10T14:00:00Z",
    updatedAt: now,
  },
];

const defaultData: WbDatabase = {
  cards: seedCards,
  prices: [
    {
      nmID: 100001,
      discount: 15,
      clubDiscount: 5,
      currencyIsoCode4217: "RUB",
      editableSizePrice: false,
    },
    {
      nmID: 100002,
      discount: 20,
      clubDiscount: 3,
      currencyIsoCode4217: "RUB",
      editableSizePrice: true,
    },
    {
      nmID: 100003,
      discount: 10,
      clubDiscount: 0,
      currencyIsoCode4217: "RUB",
      editableSizePrice: false,
    },
    {
      nmID: 100004,
      discount: 30,
      clubDiscount: 5,
      currencyIsoCode4217: "RUB",
      editableSizePrice: false,
    },
  ],
  lastNmID: 100004,
  lastChrtID: 200008,
  lastImtID: 300004,
};

let dbInstance: Awaited<
  ReturnType<typeof JSONFilePreset<WbDatabase>>
> | null = null;

export async function getDb() {
  if (!dbInstance) {
    mkdirSync("data", { recursive: true });
    dbInstance = await JSONFilePreset<WbDatabase>(
      "data/db.json",
      defaultData
    );
  }
  await dbInstance.read();
  return dbInstance;
}
