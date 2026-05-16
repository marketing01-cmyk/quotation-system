export type Customer = {
  id: string;
  company: string;
  contact: string;
  email: string;
  phone: string;
};

export type QuoteItem = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type QuoteStatus = "Draft" | "Sent" | "Accepted" | "Rejected";

export type Quote = {
  id: string;
  quoteNumber: string;
  customerId: string;
  customerName: string;
  items: QuoteItem[];
  total: number;
  status: QuoteStatus;
  createdAt: string;
  salesperson: string;
};

export const customers: Customer[] = [
  { id: "c1", company: "Apex Manufacturing", contact: "James Lim", email: "james@apexmfg.com", phone: "+60 12-345 6789" },
  { id: "c2", company: "Bright Horizons Sdn Bhd", contact: "Sarah Tan", email: "sarah@brighthorizons.my", phone: "+60 11-234 5678" },
  { id: "c3", company: "CoreTech Solutions", contact: "David Wong", email: "david@coretech.io", phone: "+60 16-789 0123" },
  { id: "c4", company: "Delta Packaging", contact: "Michelle Ng", email: "michelle@deltapkg.com", phone: "+60 17-456 7890" },
  { id: "c5", company: "Evergreen Exports", contact: "Kevin Chan", email: "kevin@evergreenex.com", phone: "+60 19-321 6547" },
  { id: "c6", company: "Fusion Print House", contact: "Lily Ong", email: "lily@fusionprint.com.my", phone: "+60 12-890 1234" },
];

export const quotes: Quote[] = [
  {
    id: "q1",
    quoteNumber: "QT-2026-001",
    customerId: "c1",
    customerName: "Apex Manufacturing",
    items: [
      { id: "i1", description: "Business Cards (500 pcs)", quantity: 2, unitPrice: 120 },
      { id: "i2", description: "A4 Letterhead (1000 pcs)", quantity: 1, unitPrice: 280 },
    ],
    total: 520,
    status: "Accepted",
    createdAt: "2026-05-02",
    salesperson: "Alice Yap",
  },
  {
    id: "q2",
    quoteNumber: "QT-2026-002",
    customerId: "c2",
    customerName: "Bright Horizons Sdn Bhd",
    items: [
      { id: "i1", description: "Roll-Up Banner 85x200cm", quantity: 3, unitPrice: 150 },
    ],
    total: 450,
    status: "Sent",
    createdAt: "2026-05-05",
    salesperson: "Ben Koh",
  },
  {
    id: "q3",
    quoteNumber: "QT-2026-003",
    customerId: "c3",
    customerName: "CoreTech Solutions",
    items: [
      { id: "i1", description: "Brochure A5 4-fold (2000 pcs)", quantity: 1, unitPrice: 680 },
      { id: "i2", description: "Envelope C5 (500 pcs)", quantity: 2, unitPrice: 95 },
    ],
    total: 870,
    status: "Draft",
    createdAt: "2026-05-08",
    salesperson: "Alice Yap",
  },
  {
    id: "q4",
    quoteNumber: "QT-2026-004",
    customerId: "c4",
    customerName: "Delta Packaging",
    items: [
      { id: "i1", description: "Custom Box Label (5000 pcs)", quantity: 1, unitPrice: 420 },
    ],
    total: 420,
    status: "Rejected",
    createdAt: "2026-05-09",
    salesperson: "Ben Koh",
  },
  {
    id: "q5",
    quoteNumber: "QT-2026-005",
    customerId: "c5",
    customerName: "Evergreen Exports",
    items: [
      { id: "i1", description: "Flyer A5 Full Colour (3000 pcs)", quantity: 2, unitPrice: 310 },
      { id: "i2", description: "Poster A2 (100 pcs)", quantity: 1, unitPrice: 250 },
    ],
    total: 870,
    status: "Sent",
    createdAt: "2026-05-11",
    salesperson: "Alice Yap",
  },
  {
    id: "q6",
    quoteNumber: "QT-2026-006",
    customerId: "c6",
    customerName: "Fusion Print House",
    items: [
      { id: "i1", description: "Notebook A5 (200 pcs)", quantity: 1, unitPrice: 890 },
    ],
    total: 890,
    status: "Draft",
    createdAt: "2026-05-14",
    salesperson: "Ben Koh",
  },
  {
    id: "q7",
    quoteNumber: "QT-2026-007",
    customerId: "c1",
    customerName: "Apex Manufacturing",
    items: [
      { id: "i1", description: "Packaging Insert Card (10000 pcs)", quantity: 1, unitPrice: 560 },
    ],
    total: 560,
    status: "Accepted",
    createdAt: "2026-05-15",
    salesperson: "Alice Yap",
  },
];
