"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Customer, Quote, QuoteStatus } from "./mockData";
import { supabase, CustomerRow, QuoteRow, QuoteItemRow } from "./supabase";

// ─── Mappers (DB snake_case → app camelCase) ──────────────────────────────────

function toCustomer(r: CustomerRow): Customer {
  return { id: r.id, company: r.company, contact: r.contact, email: r.email, phone: r.phone };
}

function toQuote(r: QuoteRow): Quote {
  return {
    id: r.id,
    quoteNumber: r.quote_number,
    customerId: r.customer_id ?? "",
    customerName: r.customer_name,
    salesperson: r.salesperson,
    total: Number(r.total),
    status: r.status,
    createdAt: r.created_at,
    items: (r.quote_items ?? []).map((i: QuoteItemRow) => ({
      id: i.id,
      description: i.description,
      quantity: i.quantity,
      unitPrice: Number(i.unit_price),
    })),
  };
}

// ─── Context type ─────────────────────────────────────────────────────────────

type StoreCtx = {
  customers: Customer[];
  quotes: Quote[];
  loading: boolean;
  addCustomer: (data: Omit<Customer, "id">) => Promise<void>;
  updateCustomer: (customer: Customer) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  addQuote: (data: Omit<Quote, "id" | "quoteNumber" | "createdAt">) => Promise<Quote>;
  updateQuoteStatus: (id: string, status: QuoteStatus) => Promise<void>;
};

const StoreContext = createContext<StoreCtx | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function StoreProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  // Load all data once on mount
  useEffect(() => {
    async function load() {
      const [{ data: custRows }, { data: quoteRows }] = await Promise.all([
        supabase.from("customers").select("*").order("created_at", { ascending: true }),
        supabase.from("quotes").select("*, quote_items(*)").order("created_at", { ascending: false }),
      ]);
      setCustomers((custRows ?? []).map(toCustomer));
      setQuotes((quoteRows ?? []).map(toQuote));
      setLoading(false);
    }
    load();
  }, []);

  // ── Customer actions ───────────────────────────────────────────────────────

  async function addCustomer(data: Omit<Customer, "id">) {
    const { data: row, error } = await supabase
      .from("customers")
      .insert({ company: data.company, contact: data.contact, email: data.email, phone: data.phone })
      .select()
      .single();
    if (error) throw new Error(error.message);
    setCustomers((p) => [...p, toCustomer(row)]);
  }

  async function updateCustomer(customer: Customer) {
    const { error } = await supabase
      .from("customers")
      .update({ company: customer.company, contact: customer.contact, email: customer.email, phone: customer.phone })
      .eq("id", customer.id);
    if (error) throw new Error(error.message);
    setCustomers((p) => p.map((c) => (c.id === customer.id ? customer : c)));
  }

  async function deleteCustomer(id: string) {
    const { error } = await supabase.from("customers").delete().eq("id", id);
    if (error) throw new Error(error.message);
    setCustomers((p) => p.filter((c) => c.id !== id));
  }

  // ── Quote actions ──────────────────────────────────────────────────────────

  async function addQuote(data: Omit<Quote, "id" | "quoteNumber" | "createdAt">): Promise<Quote> {
    // Generate next quote number from current max
    const nums = quotes.map((q) => parseInt(q.quoteNumber.split("-")[2])).filter((n) => !isNaN(n));
    const next = (nums.length > 0 ? Math.max(...nums) : 0) + 1;
    const quoteNumber = `QT-2026-${String(next).padStart(3, "0")}`;

    // Insert quote row
    const { data: quoteRow, error: qErr } = await supabase
      .from("quotes")
      .insert({
        quote_number: quoteNumber,
        customer_id: data.customerId || null,
        customer_name: data.customerName,
        salesperson: data.salesperson,
        total: data.total,
        status: data.status,
      })
      .select()
      .single();
    if (qErr) throw new Error(qErr.message);

    // Insert items
    if (data.items.length > 0) {
      const { error: iErr } = await supabase.from("quote_items").insert(
        data.items.map((i) => ({
          quote_id: quoteRow.id,
          description: i.description,
          quantity: i.quantity,
          unit_price: i.unitPrice,
        }))
      );
      if (iErr) throw new Error(iErr.message);
    }

    // Fetch the full quote with items to return
    const { data: full, error: fErr } = await supabase
      .from("quotes")
      .select("*, quote_items(*)")
      .eq("id", quoteRow.id)
      .single();
    if (fErr) throw new Error(fErr.message);

    const mapped = toQuote(full);
    setQuotes((p) => [mapped, ...p]);
    return mapped;
  }

  async function updateQuoteStatus(id: string, status: QuoteStatus) {
    const { error } = await supabase.from("quotes").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    setQuotes((p) => p.map((q) => (q.id === id ? { ...q, status } : q)));
  }

  return (
    <StoreContext.Provider
      value={{ customers, quotes, loading, addCustomer, updateCustomer, deleteCustomer, addQuote, updateQuoteStatus }}
    >
      {children}
    </StoreContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be inside StoreProvider");
  return ctx;
}
