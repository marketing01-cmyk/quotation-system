import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(url, key);

// ─── DB row types (snake_case from Postgres) ───────────────────────────────────

export type CustomerRow = {
  id: string;
  company: string;
  contact: string;
  email: string;
  phone: string;
  created_at: string;
};

export type QuoteRow = {
  id: string;
  quote_number: string;
  customer_id: string | null;
  customer_name: string;
  salesperson: string;
  total: number;
  status: "Draft" | "Sent" | "Accepted" | "Rejected";
  created_at: string;
  quote_items: QuoteItemRow[];
};

export type QuoteItemRow = {
  id: string;
  quote_id: string;
  description: string;
  quantity: number;
  unit_price: number;
};
