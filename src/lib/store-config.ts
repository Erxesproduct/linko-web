import type { OrderStatusKey } from "./types";

export interface DeliveryZoneConfig {
  id: string;
  title: string;
  fee: number;
  eta: string;
  coverage: string;
  note: string;
  isPickup?: boolean;
  isRural?: boolean;
}

export interface OrderStatusDefinition {
  key: OrderStatusKey;
  label: string;
  description: string;
  step: number;
}

export const STORE_CONFIG = {
  brandName: "LINKO",
  domain: "linko.mn",
  heroEyebrow: "THIS IS WHERE TECHNOLOGY MEETS EVERYDAY LIFE.",
  heroHeadline: "TECHNOLOGY, BEAUTIFULLY CONNECTED.",
  heroSublineMn: "Таны өдөр тутмын амьдралыг илүү ухаалаг, хялбар болгох технологийн шийдлүүд.",
  phone: "89003785",
  altPhone: "99970492",
  email: "gwemongolia@gmail.com",
  storeLocation: {
    name: "LINKO / MOMAX Store — HAITEKU Center",
    address: "Мишээл сити, HAITEKU технологи инновацийн төв, MOMAX Store, K1",
    city: "Улаанбаатар хот, Хан-Уул дүүрэг",
  },
  social: {
    facebook: "https://www.facebook.com/LinkOstore",
    instagram: "https://www.instagram.com/momax_mongolia/",
    momaxFacebook: "https://www.facebook.com/MomaxMN",
    esrFacebook: "https://www.facebook.com/esrmongolia",
    esrInstagram: "https://www.instagram.com/esrmongolia/",
    website: "https://linko.mn/",
  },
  paymentNote:
    "Та OmniWay, StorePay болон PocketZero нөхцлөөр хүссэн бараагаа 4–6 хуваан төлөх боломжтой. Төлбөр баталгаажсаны дараа захиалга бүртгэгдэж, хүргэлт хийгдэнэ.",
  deliveryZones: [
    {
      id: "ub-central",
      title: "Улаанбаатар хотын төвийн бүс",
      fee: 8000,
      eta: "Төлбөр баталгаажсанаас хойш 24 цагт багтан хүргэнэ",
      coverage: "Улаанбаатар хотын төвийн бүсүүд — төлбөр дээр автоматаар нэмэгдэнэ",
      note: "Хаяг дутуу, утсаа авахгүй, хүлээн авагч байхгүй тохиолдолд гарсан зардлыг хэрэглэгч хариуцна.",
    },
    {
      id: "ub-outer",
      title: "Улаанбаатар хотын захын бүс",
      fee: 10000,
      eta: "Төлбөр баталгаажсанаас хойш 24 цагт багтан хүргэнэ",
      coverage: "Улаанбаатар хотын захын бүсүүд — төлбөр дээр автоматаар нэмэгдэнэ",
      note: "Хүргэлтийн хаяг болон утасны дугаараа үнэн зөв оруулна уу.",
    },
    {
      id: "rural-post",
      title: "Орон нутгийн шуудангийн хүргэлт",
      fee: 0,
      eta: "Баталгаажсанаас хойш шуудангаар илгээнэ",
      coverage: "21 аймаг руу Монгол шуудан болон тээврээр илгээнэ",
      note: "Орон нутгийн шуудангийн тээврийн зардлыг хүлээн авагч тусад нь төлнө.",
      isRural: true,
    },
    {
      id: "store-pickup",
      title: "Мишээл сити, HAITEKU төв (K1) дэлгүүрээс авах",
      fee: 0,
      eta: "Захиалга баталгаажсаны дараа дэлгүүр дээр бэлэн болно",
      coverage: "Мишээл сити, HAITEKU технологи инновацийн төв, MOMAX Store, K1",
      note: "Хүргэлтийн төлбөргүй · Дэлгүүр дээр биетээр шалгаж авах боломжтой.",
      isPickup: true,
    },
  ] as DeliveryZoneConfig[],
  orderStatuses: [
    {
      key: "pending_payment",
      label: "Төлбөр хүлээгдэж байна",
      description: "Захиалга бүртгэгдлээ · Төлбөр баталгаажуулалт хүлээгдэж байна",
      step: 1,
    },
    {
      key: "payment_verified",
      label: "Төлбөр баталгаажсан",
      description: "Төлбөр баталгаажсан · HAITEKU K1 агуулах руу дамжуулагдлаа",
      step: 2,
    },
    {
      key: "packing",
      label: "Шалгаж савлаж байна",
      description: "Бүтээгдэхүүний загвар, нийцэл болон иж бүрдлийг шалган савлаж байна",
      step: 3,
    },
    {
      key: "out_for_delivery",
      label: "Хүргэлтэд гарсан",
      description: "Хүргэлтийн ажилтан эсвэл шуудан руу гарлаа (24 цагт багтан хүргэнэ)",
      step: 4,
    },
    {
      key: "delivered",
      label: "Хүргэгдсэн",
      description: "Захиалга амжилттай хүлээлгэн өглөө",
      step: 5,
    },
    {
      key: "cancelled",
      label: "Цуцлагдсан",
      description: "Захиалга цуцлагдсан",
      step: 0,
    },
  ] as OrderStatusDefinition[],
};

export function formatMnt(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")}₮`;
}

export function calculateDeliveryFee(zoneId: string): number {
  const zone = STORE_CONFIG.deliveryZones.find((z) => z.id === zoneId);
  if (!zone) return 8000;
  return zone.fee;
}
