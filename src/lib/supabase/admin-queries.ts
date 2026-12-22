import { createClient } from "@/lib/supabase/server";
import { sortByPriority } from "@/lib/finance";
import { getAppSettings } from "@/lib/supabase/queries";
import type { Json } from "@/lib/supabase/types";

async function getAdminQueryContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Authentication required.");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profileError) throw profileError;
  if (profile.role !== "admin" && profile.role !== "vendor") {
    throw new Error("Administrator or seller role required.");
  }

  return { supabase, userId: user.id, isVendor: profile.role === "vendor" };
}

export async function getAdminProducts() {
  const { supabase, userId, isVendor } = await getAdminQueryContext();
  let query = supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, status, category_id, vendor_id, product_images(url, position), product_variants(id, sku, size, color, stock_quantity, low_stock_threshold)"
    );
  if (isVendor) query = query.eq("vendor_id", userId);
  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getAdminProduct(id: string) {
  const { supabase, userId, isVendor } = await getAdminQueryContext();
  let query = supabase
    .from("products")
    .select(
      "id, slug, name, description_short, description_long, base_price_mxn_cents, status, category_id, vendor_id, attributes, product_images(id, url, position), product_variants(id, sku, size, color, stock_quantity, low_stock_threshold, price_override_mxn_cents)"
    )
    .eq("id", id);
  if (isVendor) query = query.eq("vendor_id", userId);
  const { data, error } = await query.single();

  if (error) throw error;
  return data;
}

export async function getLowStockVariants() {
  const { supabase, userId, isVendor } = await getAdminQueryContext();
  let query = supabase
    .from("product_variants")
    .select(
      "id, sku, size, color, stock_quantity, low_stock_threshold, product_id, products!inner(name, slug, vendor_id)"
    );
  if (isVendor) query = query.eq("products.vendor_id", userId);
  const { data, error } = await query.order("stock_quantity", { ascending: true });

  if (error) throw error;
  return data.filter((variant) => variant.stock_quantity <= variant.low_stock_threshold);
}

export async function getAllVariantsForInventory() {
  const { supabase, userId, isVendor } = await getAdminQueryContext();
  let query = supabase
    .from("product_variants")
    .select(
      "id, sku, size, color, stock_quantity, low_stock_threshold, product_id, products!inner(name, slug, vendor_id)"
    );
  if (isVendor) query = query.eq("products.vendor_id", userId);
  const { data, error } = await query.order("stock_quantity", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getOrdersForRole() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, status, currency, total_cents, created_at, user_id, order_items(id, quantity, unit_price_cents, product_name_snapshot, vendor_id)"
    )
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getContactMessages() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("id, name, email, subject, message, status, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getPromoCodes() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("promo_codes")
    .select("id, code, discount_type, discount_value, min_order_cents, usage_limit, times_used, is_active, expires_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Sales analytics are built from order_items, not from orders.total_cents:
// an order can mix several businesses (and carry shipping and discounts), so the
// order total says nothing about what ONE seller earned. order_items is already
// RLS-scoped — a vendor only receives their own lines, an admin receives all —
// so this one query serves both roles without any manual filtering.
// Orders paid in USD store USD cents; they are converted to MXN at the current
// exchange rate (the rate at the time of sale is not stored).
export async function getSalesAnalytics(days = 30) {
  const supabase = await createClient();
  const since = new Date();
  since.setDate(since.getDate() - days);

  const [{ data, error }, settings] = await Promise.all([
    supabase
      .from("order_items")
      .select(
        "order_id, quantity, unit_price_cents, product_name_snapshot, orders!inner(created_at, status, currency), product_variants(product_id)"
      )
      .in("orders.status", ["paid", "fulfilled", "completed"])
      .gte("orders.created_at", since.toISOString()),
    getAppSettings(),
  ]);

  if (error) throw error;

  const toMxn = (cents: number, currency: string) =>
    currency === "USD" ? Math.round(cents * settings.usd_exchange_rate) : cents;

  const byDay = new Map<string, number>();
  const orderIds = new Set<string>();
  const products = new Map<string, { name: Json; units: number; revenueCents: number }>();
  let totalCents = 0;

  for (const item of data) {
    const lineCents = toMxn(item.unit_price_cents * item.quantity, item.orders.currency);
    totalCents += lineCents;
    orderIds.add(item.order_id);

    const day = item.orders.created_at.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + lineCents);

    const productId = item.product_variants?.product_id;
    if (productId) {
      const existing = products.get(productId);
      if (existing) {
        existing.units += item.quantity;
        existing.revenueCents += lineCents;
      } else {
        products.set(productId, {
          name: item.product_name_snapshot,
          units: item.quantity,
          revenueCents: lineCents,
        });
      }
    }
  }

  const revenueByDay: { day: string; totalCents: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    revenueByDay.push({ day: key, totalCents: byDay.get(key) ?? 0 });
  }

  return {
    revenueByDay,
    totalCents,
    paidOrders: orderIds.size,
    avgOrderCents: orderIds.size > 0 ? Math.round(totalCents / orderIds.size) : 0,
    topProducts: [...products.values()].sort((a, b) => b.units - a.units).slice(0, 5),
  };
}

export async function getOrderStatusCounts() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("orders").select("status");
  if (error) throw error;

  const counts = new Map<string, number>();
  for (const order of data) {
    counts.set(order.status, (counts.get(order.status) ?? 0) + 1);
  }
  return counts;
}

// admin_list_users() is a SECURITY DEFINER function (profiles has no email —
// that lives in auth.users, which isn't exposed to PostgREST directly) that
// returns rows itself only when the caller is an admin, so no service-role
// key is needed here.
export async function getAdminUsers() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_users");

  if (error) throw error;
  return data;
}

export async function getBusinesses() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("businesses")
    .select("id, slug, name, description, logo_url, banner_url, is_active, created_at, owner_id, profiles!businesses_owner_id_fkey(full_name)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getBusinessById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(
      "id, slug, name, description, logo_url, banner_url, is_active, owner_id, tagline, city, state, seller_type, verified_at, is_official, profiles!businesses_owner_id_fkey(full_name)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getSellerApplications() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("seller_applications")
    .select(
      "id, user_id, business_name, description, phone, document_path, status, rejection_reason, created_at, reviewed_at, profiles!seller_applications_user_id_fkey(full_name)"
    )
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Identity documents live in a private bucket; only admins can sign URLs for them.
export async function getApplicationDocumentUrl(path: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from("seller-documents")
    .createSignedUrl(path, 60 * 10);
  if (error) return null;
  return data.signedUrl;
}

// Admins see every review (RLS), hidden ones included, newest first.
export async function getReviewsForModeration(limit = 100) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, rating, title, comment, is_verified_purchase, is_hidden, created_at, products(name, slug), profiles(full_name)"
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

// Admin view of the email queue (RLS: admins only).
export async function getEmailOutbox(limit = 50) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("email_outbox")
    .select("id, to_email, template, status, attempts, last_error, created_at, sent_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;

  const counts = new Map<string, number>();
  for (const status of ["pending", "sent", "failed"]) {
    const { count } = await supabase
      .from("email_outbox")
      .select("id", { count: "exact", head: true })
      .eq("status", status);
    counts.set(status, count ?? 0);
  }
  return { rows: data, counts };
}

export type EmailSchedulerStatus = {
  secret_configured: boolean;
  job_active: boolean;
  pending: number;
  oldest_pending_at: string | null;
  /** Age of the oldest pending email, computed here so the page stays pure. */
  oldest_pending_minutes: number | null;
};

// State of the programmed sending (pg_cron + the shared secret). Never includes the secret.
export async function getEmailSchedulerStatus(): Promise<EmailSchedulerStatus | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("email_scheduler_status");
  if (error || !data || typeof data !== "object" || Array.isArray(data)) return null;
  const status = data as unknown as Omit<EmailSchedulerStatus, "oldest_pending_minutes">;
  return {
    ...status,
    oldest_pending_minutes: status.oldest_pending_at
      ? Math.round((Date.now() - new Date(status.oldest_pending_at).getTime()) / 60_000)
      : null,
  };
}

// Admin audit trail, newest first. `table` narrows it to one kind of record.
export async function getAuditLog(table?: string, limit = 100) {
  const supabase = await createClient();
  let query = supabase
    .from("admin_audit_log")
    .select("id, table_name, record_id, action, changes, created_at, profiles(full_name)");
  if (table) query = query.eq("table_name", table);
  const { data, error } = await query.order("id", { ascending: false }).limit(limit);
  if (error) throw error;
  return data;
}

// Admin queue of data requests, pending first.
export async function getDataRequests() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("data_requests")
    .select("id, kind, status, admin_note, created_at, resolved_at, user_id, profiles!data_requests_user_id_fkey(full_name)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return [...data].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
}

export type SellerBalance = {
  gross_mxn_cents: number;
  commission_mxn_cents: number;
  net_mxn_cents: number;
  commission_bps: number;
  items: number;
};

/** Saldo del vendedor en sesión (null si la consulta falla). */
export async function getMySellerBalance(): Promise<SellerBalance | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("seller_balance", {});
  if (error) return null;
  return (data ?? null) as SellerBalance | null;
}

/** Ventas brutas por día (MXN, centavos) de los últimos `days` días del vendedor en sesión. */
export async function getMySalesByDay(days = 7) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("seller_sales_by_day", { p_days: days });
  if (error) return [];
  return (data ?? []).map((row) => ({ day: row.day, cents: Number(row.gross_mxn_cents) }));
}

/** Solicitudes de vendedor pendientes, las más antiguas primero (RLS: solo el administrador las ve). */
export async function getPendingSellerApplications(limit = 5) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("seller_applications")
    .select("id, business_name, seller_type, created_at, document_path")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(limit);
  if (error) return [];
  return data ?? [];
}

/** Devoluciones abiertas, con prioridad alta primero y luego por fecha límite de respuesta. */
export async function getPriorityReturns(limit = 3) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("return_requests")
    .select("id, reason, priority, status, response_due_at, created_at")
    .in("status", ["requested", "escalated"])
    .order("response_due_at", { ascending: true, nullsFirst: false })
    .limit(50);
  if (error) return [];
  return sortByPriority(data ?? []).slice(0, limit);
}

/** Últimas liquidaciones (RLS: el administrador ve todas). */
export async function getRecentPayouts(limit = 4) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("seller_payouts")
    .select("id, reference, gross_mxn_cents, commission_mxn_cents, net_mxn_cents, status, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return data ?? [];
}

/** Store coupons the signed-in user may see: a seller's own, every store's for an admin (RLS). */
export async function getStoreCoupons() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_coupons")
    .select("id, code, discount_type, discount_value, min_order_cents, usage_limit, times_used, is_active, businesses(name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
