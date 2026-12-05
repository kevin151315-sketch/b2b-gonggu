export interface AuctionItem {
  id: string;
  category: "카페" | "배달음식점" | "매장공통";
  title: string;
  spec: string;
  region: string;
  moq: number;
  marketPrice: number;
  targetPrice: number;
  currentBoxes: number;
  targetBoxes: number;
  storeCount: number;
  deadline: string;
}

export const INITIAL_AUCTIONS: AuctionItem[] = [
  {
    id: "cup-16oz",
    category: "카페",
    title: "16oz 투명 PET 테이크아웃 컵 + 뚜껑 세트",
    spec: "1박스 = 1,000개입 (92파이)",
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
    region: "경남/부산권 직배송",
    moq: 2,
    marketPrice: 42000,
    targetPrice: 31000,
    currentBoxes: 185,
    targetBoxes: 300,
    storeCount: 39,
    deadline: "2일 후 마감",
  },
];
