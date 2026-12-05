export interface AuctionItem {
  id: string;
  category: "카페" | "배달음식점" | "매장공통";
  title: string;
  spec: string;
  qualityStandard: string;
  region: string;
  moq: number;
  marketPrice: number;
  targetPrice: number;
  currentBoxes: number;
  targetBoxes: number;
  storeCount: number;
  deadline: string;
}

export interface BidRecord {
  auctionId: string;
  vendorName: string;
  maskedName: string;
  bizNumber: string;
  phone: string;
  price: number;
  timestamp: string;
  deliveryRate: string;
  rating: string;
  completedCount: number;
}

export const INITIAL_AUCTIONS: AuctionItem[] = [
  {
    id: "cup-16oz",
    category: "카페",
    title: "16oz 투명 PET 테이크아웃 컵 + 뚜껑 세트",
    spec: "1박스 = 1,000개입 (92파이)",
    qualityStandard: "개당 중량 12.5g 이상 · 국내산 식품용 PET 원료",
    region: "경남/부산권 직배송",
    moq: 3,
    marketPrice: 68000,
    targetPrice: 49000,
    currentBoxes: 342,
    targetBoxes: 500,
    storeCount: 48,
    deadline: "오늘 22:00 마감",
  },
  {
    id: "pp-bowl-105",
    category: "배달음식점",
    title: "전자레인지 가능 PP 국물용기 (중) + 뚜껑",
    spec: "1박스 = 600개입 (고강도)",
    qualityStandard: "내열온도 120℃ 인증 · 뚜껑 누수 방지 밀폐형",
    region: "전국 택배/화물",
    moq: 3,
    marketPrice: 54000,
    targetPrice: 39500,
    currentBoxes: 410,
    targetBoxes: 500,
    storeCount: 62,
    deadline: "내일 18:00 마감",
  },
  {
    id: "pos-paper-79",
    category: "매장공통",
    title: "포스기/키오스크 영수증 감열지 (79x70)",
    spec: "1박스 = 50롤 (고감도 무분진)",
    qualityStandard: "BPA-Free 인증 · 58g/㎡ 고밀도 국산 원지",
    region: "경남/부산권 직배송",
    moq: 2,
    marketPrice: 42000,
    targetPrice: 31000,
    currentBoxes: 300,
    targetBoxes: 300,
    storeCount: 54,
    deadline: "마감 완료",
  },
];

export const INITIAL_BIDS: BidRecord[] = [
  {
    auctionId: "cup-16oz",
    vendorName: "(주)대성패키지",
    maskedName: "(주)대*패키지",
    bizNumber: "609-81-12345",
    phone: "055-222-1111",
    price: 51500,
    timestamp: "14:20:11",
    deliveryRate: "98.5%",
    rating: "4.8",
    completedCount: 14,
  },
  {
    auctionId: "cup-16oz",
    vendorName: "대한용기물류",
    maskedName: "대*용기물류",
    bizNumber: "608-86-54321",
    phone: "051-333-2222",
    price: 48500,
    timestamp: "16:05:42",
    deliveryRate: "99.4%",
    rating: "4.9",
    completedCount: 27,
  },
  {
    auctionId: "pp-bowl-105",
    vendorName: "성산유통",
    maskedName: "성*유통",
    bizNumber: "609-12-98765",
    phone: "055-244-8888",
    price: 39000,
    timestamp: "11:40:05",
    deliveryRate: "99.0%",
    rating: "4.9",
    completedCount: 19,
  },
  {
    auctionId: "pos-paper-79",
    vendorName: "경남오피스",
    maskedName: "경*오피스",
    bizNumber: "609-33-11223",
    phone: "055-211-3344",
    price: 33000,
    timestamp: "09:15:30",
    deliveryRate: "97.8%",
    rating: "4.7",
    completedCount: 8,
  },
  {
    auctionId: "pos-paper-79",
    vendorName: "부산포스총판",
    maskedName: "부*포스총판",
    bizNumber: "601-44-55667",
    phone: "051-777-8899",
    price: 31500,
    timestamp: "13:30:18",
    deliveryRate: "99.1%",
    rating: "4.8",
    completedCount: 21,
  },
  {
    auctionId: "pos-paper-79",
    vendorName: "(주)창원페이퍼",
    maskedName: "(주)창*페이퍼",
    bizNumber: "609-88-77665",
    phone: "055-288-9900",
    price: 29800,
    timestamp: "17:50:09",
    deliveryRate: "99.7%",
    rating: "4.9",
    completedCount: 34,
  },
];
