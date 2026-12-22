// import { unstable_cache } from "next/cache";
// import { createClient } from "@/lib/supabase/server";
// import { createPublicClient } from "@/lib/supabase/public";
// import type { Database } from "@/lib/supabase/types";
// import type { SupabaseClient } from "@supabase/supabase-js";
// import { escapeLike, normalizeModelCode } from "@/lib/model-code";

// // Deactivating a business ("Activo" off in /admin/negocios) is the only
// // pause control an admin has over a seller — it has to actually hide that
// // vendor's products from every general listing, not just their storefront
// // page, or the checkbox lies about what it does. businesses is publicly
// // readable, so this needs no service-role client.
// async function getInactiveVendorIds(supabase: SupabaseClient<Database>) {
//   const { data, error } = await supabase.from("businesses").select("owner_id").eq("is_active", false);
//   if (error) throw error;
//   return data.map((b) => b.owner_id);
// }

// // PostgREST's `in` filter (and its negation) needs a non-empty list, so every
// // call site guards on inactiveVendorIds.length before applying this.
// function inactiveVendorFilter(inactiveVendorIds: string[]) {
//   return `(${inactiveVendorIds.join(",")})`;
// }

// export async function getCategories() {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("categories")
//     .select("id, slug, name, position")
//     .order("position");

//   if (error) throw error;
//   return data;
// }

// export async function getCategoryShowcases(client?: SupabaseClient<Database>) {
//   const supabase = client ?? (await createClient());
//   const { data, error } = await supabase
//     .from("categories")
//     .select(
//       "id, slug, name, position, products(status, created_at, product_images(url, position))"
//     )
//     .order("position");

//   if (error) throw error;

//   return data.map((category) => {
//     const activeProducts = category.products
//       .filter((product) => product.status === "active")
//       .sort((a, b) => a.created_at.localeCompare(b.created_at));
//     const image = activeProducts[0]?.product_images
//       ?.slice()
//       .sort((a, b) => a.position - b.position)[0];

//     return {
//       id: category.id,
//       slug: category.slug,
//       name: category.name,
//       imageUrl: image?.url ?? null,
//     };
//   });
// }

// export async function getFeaturedProducts(limit = 8, client?: SupabaseClient<Database>) {
//   const supabase = client ?? (await createClient());
//   const inactiveVendorIds = await getInactiveVendorIds(supabase);

//   let query = supabase
//     .from("products")
//     .select(
//       "id, slug, name, base_price_mxn_cents, category_id, businesses(name, slug), product_images(url, position)"
//     )
//     .eq("status", "active")
//     .eq("is_featured", true);
//   if (inactiveVendorIds.length > 0) {
//     query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
//   }

//   const { data, error } = await query.order("created_at", { ascending: false }).limit(limit);

//   if (error) throw error;
//   return data;
// }

// async function getProductsByCategoryCore(client: SupabaseClient<Database>, categorySlug: string) {
//   const supabase = client;
//   const { data: category, error: categoryError } = await supabase
//     .from("categories")
//     .select("id, slug, name")
//     .eq("slug", categorySlug)
//     .single();

//   if (categoryError) throw categoryError;

//   const inactiveVendorIds = await getInactiveVendorIds(supabase);
//   let productsQuery = supabase
//     .from("products")
//     .select(
//       "id, slug, name, description_short, base_price_mxn_cents, attributes, created_at, businesses(name, slug), product_images(url, position), product_variants(id, size, color, stock_quantity)"
//     )
//     .eq("category_id", category.id)
//     .eq("status", "active");
//   if (inactiveVendorIds.length > 0) {
//     productsQuery = productsQuery.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
//   }

//   const { data: products, error: productsError } = await productsQuery.order("created_at", {
//     ascending: false,
//   });

//   if (productsError) throw productsError;

//   return { category, products };
// }

// export async function getNewArrivals(limit = 8, client?: SupabaseClient<Database>) {
//   const supabase = client ?? (await createClient());
//   const inactiveVendorIds = await getInactiveVendorIds(supabase);

//   let query = supabase
//     .from("products")
//     .select("id, slug, name, base_price_mxn_cents, businesses(name, slug), product_images(url, position)")
//     .eq("status", "active");
//   if (inactiveVendorIds.length > 0) {
//     query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
//   }

//   const { data, error } = await query.order("created_at", { ascending: false }).limit(limit);

//   if (error) throw error;
//   return data;
// }

// export async function getBestSellers(limit = 8, client?: SupabaseClient<Database>) {
//   // Sitewide sales ranking from a SECURITY DEFINER function that returns only
//   // product ids and unit counts (no orders, no customers), so the storefront
//   // needs no service-role key. Orders that were refunded or cancelled don't count.
//   const supabase = client ?? (await createClient());
//   const { data: ranking, error } = await supabase.rpc("best_selling_product_ids", { p_limit: limit });
//   if (error) throw error;

//   const topProductIds = (ranking ?? []).map((row) => row.product_id);
//   if (topProductIds.length === 0) return [];

//   const inactiveVendorIds = await getInactiveVendorIds(supabase);
//   let productsQuery = supabase
//     .from("products")
//     .select("id, slug, name, base_price_mxn_cents, businesses(name, slug), product_images(url, position)")
//     .in("id", topProductIds)
//     .eq("status", "active");
//   if (inactiveVendorIds.length > 0) {
//     productsQuery = productsQuery.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
//   }

//   const { data: products, error: productsError } = await productsQuery;

//   if (productsError) throw productsError;

//   const order = new Map(topProductIds.map((id, index) => [id, index]));
//   return [...products].sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
// }

// // ---------------------------------------------------------------------------------------
// // Cached public reads. The home page and the header used to hit Supabase on every visit
// // (several round trips, one after another). The catalog changes rarely, so it is kept for a
// // minute and refreshed in the background; admin actions that change products, images or
// // businesses call revalidateTag("catalog") so a change shows up right away. Prices on cards
// // are display-only: checkout always recomputes them from the database.
// export const getHomeData = unstable_cache(
//   async () => {
//     const client = createPublicClient();
//     const [showcases, featuredProducts, newArrivals, bestSellers] = await Promise.all([
//       getCategoryShowcases(client),
//       getFeaturedProducts(8, client),
//       getNewArrivals(8, client),
//       getBestSellers(8, client),
//     ]);
//     return { showcases, featuredProducts, newArrivals, bestSellers };
//   },
//   ["home-data-v1"],
//   { revalidate: 60, tags: ["catalog"] }
// );

// export const getCachedCategories = unstable_cache(
//   async () => {
//     const { data, error } = await createPublicClient()
//       .from("categories")
//       .select("id, slug, name, position")
//       .order("position");
//     if (error) throw error;
//     return data;
//   },
//   ["categories-v1"],
//   { revalidate: 300, tags: ["catalog"] }
// );

// // Only for what is DISPLAYED (the exchange rate shown in the price switcher). Anything that
// // charges money keeps using getAppSettings, which always reads the live row.
// export const getCachedAppSettings = unstable_cache(
//   async () => {
//     const { data, error } = await createPublicClient()
//       .from("app_settings")
//       .select("usd_exchange_rate, free_shipping_threshold_mxn_cents, demo_payments_enabled")
//       .eq("id", 1)
//       .single();
//     if (error) throw error;
//     return data;
//   },
//   ["app-settings-v1"],
//   { revalidate: 60, tags: ["app-settings"] }
// );

// async function getProductBySlugCore(client: SupabaseClient<Database>, slug: string) {
//   const supabase = client;
//   const { data, error } = await supabase
//     .from("products")
//     .select(
//       "id, slug, name, description_short, description_long, base_price_mxn_cents, category_id, vendor_id, attributes, categories(slug, name), product_images(id, url, alt_text, position, variant_id), product_variants(id, sku, size, color, stock_quantity, low_stock_threshold, price_override_mxn_cents)"
//     )
//     .eq("slug", slug)
//     .eq("status", "active")
//     .single();

//   if (error) throw error;
//   return data;
// }

// async function getRelatedProductsCore(
//   client: SupabaseClient<Database>,
//   categoryId: string | null,
//   excludeProductId: string,
//   limit = 4
// ) {
//   if (!categoryId) return [];

//   const supabase = client;
//   const { data, error } = await supabase
//     .from("products")
//     .select("id, slug, name, base_price_mxn_cents, businesses(name, slug), product_images(url, position)")
//     .eq("category_id", categoryId)
//     .eq("status", "active")
//     .neq("id", excludeProductId)
//     .order("created_at", { ascending: false })
//     .limit(limit);

//   if (error) throw error;
//   return data;
// }

// // Products in the same category sold by OTHER businesses, cheapest first, for the
// // "compare with other businesses" block. Products have no shared catalogue id
// // (see getSameModelFromOtherBusinesses for the exact same item), so "similar" means
// // same category and a different seller.
// async function getSimilarFromOtherBusinessesCore(
//   client: SupabaseClient<Database>,
//   categoryId: string | null,
//   excludeProductId: string,
//   vendorId: string | null,
//   limit = 3
// ) {
//   if (!categoryId) return [];

//   const supabase = client;
//   const inactiveVendorIds = await getInactiveVendorIds(supabase);

//   let query = supabase
//     .from("products")
//     .select("id, slug, name, base_price_mxn_cents, businesses(name, slug), product_images(url, position)")
//     .eq("category_id", categoryId)
//     .eq("status", "active")
//     .neq("id", excludeProductId);

//   // PostgREST's neq drops NULL vendors, so spell the "different seller" rule out.
//   query = vendorId
//     ? query.or(`vendor_id.is.null,vendor_id.neq.${vendorId}`)
//     : query.not("vendor_id", "is", null);

//   if (inactiveVendorIds.length > 0) {
//     query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
//   }

//   const { data, error } = await query.order("base_price_mxn_cents", { ascending: true }).limit(limit);
//   if (error) throw error;
//   return data;
// }

// // Products with the SAME model code (the `modelo` attribute) sold by other
// // businesses, cheapest first: the exact same item, not just a similar one.
// async function getSameModelFromOtherBusinessesCore(
//   client: SupabaseClient<Database>,
//   modelCode: unknown,
//   excludeProductId: string,
//   vendorId: string | null,
//   limit = 4
// ) {
//   const model = normalizeModelCode(modelCode);
//   if (!model) return [];

//   const supabase = client;
//   const inactiveVendorIds = await getInactiveVendorIds(supabase);

//   let query = supabase
//     .from("products")
//     .select("id, slug, name, base_price_mxn_cents, businesses(name, slug), product_images(url, position)")
//     .eq("status", "active")
//     .neq("id", excludeProductId)
//     .ilike("attributes->>modelo", escapeLike(model));

//   query = vendorId
//     ? query.or(`vendor_id.is.null,vendor_id.neq.${vendorId}`)
//     : query.not("vendor_id", "is", null);

//   if (inactiveVendorIds.length > 0) {
//     query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
//   }

//   const { data, error } = await query.order("base_price_mxn_cents", { ascending: true }).limit(limit);
//   if (error) throw error;
//   return data;
// }

// export type TrackedShipment = {
//   id: string;
//   status: string;
//   carrier: string | null;
//   tracking_number: string | null;
//   sellerName: string | null;
//   /** What the customer rated this shipment, once closed. */
//   rating?: { rating: number; comment: string | null } | null;
//   /** Something the customer should know: a pause, a delay, a failed attempt or a damaged package. */
//   notice?: { kind: "paused" | "delay" | "failed_attempt" | "damaged"; until: string | null } | null;
//   steps: { step_order: number; status: string; at: string | null; done: boolean }[];
// };

// // Every shipment of an order with its timeline (real times for what happened, projected
// // times for what is left) and any notice. The database decides who may read it.
// export async function getOrderTracking(orderId: string): Promise<TrackedShipment[]> {
//   const supabase = await createClient();
//   const { data, error } = await supabase.rpc("order_tracking", { p_order: orderId });
//   if (error || !Array.isArray(data)) return [];
//   return data as unknown as TrackedShipment[];
// }

// // Tracking for a guest: the order's secret token (from the confirmation link) is the proof.
// export async function getOrderTrackingByToken(orderId: string, token: string): Promise<TrackedShipment[]> {
//   const supabase = await createClient();
//   const { data, error } = await supabase.rpc("order_tracking", { p_order: orderId, p_token: token });
//   if (error || !Array.isArray(data)) return [];
//   return data as unknown as TrackedShipment[];
// }

// export async function getWishlistProducts(userId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("wishlists")
//     .select(
//       "product_id, products(id, slug, name, base_price_mxn_cents, status, businesses(name, slug), product_images(url, position))"
//     )
//     .eq("user_id", userId)
//     .order("created_at", { ascending: false });

//   if (error) throw error;
//   return data
//     .map((row) => row.products)
//     .filter((product): product is NonNullable<typeof product> => Boolean(product))
//     .filter((product) => product.status === "active");
// }

// export async function getVariantsForCheckout(variantIds: string[]) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("product_variants")
//     .select(
//       "id, size, color, stock_quantity, price_override_mxn_cents, product_id, products(name, base_price_mxn_cents, status)"
//     )
//     .in("id", variantIds);

//   if (error) throw error;
//   return data;
// }

// export async function getProductReviews(productId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("reviews")
//     .select("id, rating, title, comment, is_verified_purchase, created_at, profiles(full_name)")
//     .eq("product_id", productId)
//     .order("created_at", { ascending: false });

//   if (error) throw error;
//   return data;
// }

// export type ReviewEligibility = "anonymous" | "already_reviewed" | "not_purchased" | "can_review";

// // Whether the current visitor may review this product. The database enforces the
// // same rule on insert (reviews_insert_buyers); this only decides what to show.
// // Both lookups go through RLS: a user can read their own orders and public reviews.
// export async function getReviewEligibility(productId: string): Promise<ReviewEligibility> {
//   const supabase = await createClient();
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();
//   if (!user) return "anonymous";

//   const [{ data: existing }, { data: purchases }] = await Promise.all([
//     supabase
//       .from("reviews")
//       .select("id")
//       .eq("product_id", productId)
//       .eq("user_id", user.id)
//       .maybeSingle(),
//     supabase
//       .from("order_items")
//       .select("id, orders!inner(user_id, status), product_variants!inner(product_id)")
//       .eq("product_variants.product_id", productId)
//       .eq("orders.user_id", user.id)
//       .in("orders.status", ["paid", "fulfilled", "completed"])
//       // the customer has to confirm the delivery before reviewing
//       .not("completed_at", "is", null)
//       .limit(1),
//   ]);

//   if (existing) return "already_reviewed";
//   return purchases && purchases.length > 0 ? "can_review" : "not_purchased";
// }

// async function searchProductsCore(client: SupabaseClient<Database>, query: string) {
//   const q = query.trim().toLowerCase();
//   if (!q) return [];

//   const supabase = client;
//   const [{ data, error }, inactiveVendorIds] = await Promise.all([
//     supabase
//       .from("products")
//       .select("id, slug, name, base_price_mxn_cents, vendor_id, businesses(name, slug), product_images(url, position)")
//       .eq("status", "active"),
//     getInactiveVendorIds(supabase),
//   ]);

//   if (error) throw error;

//   // The catalog is small enough that filtering in JS (matching either
//   // locale's name, or the seller's business name) is simpler and more forgiving than fighting Postgres
//   // JSONB operators through the query builder for a couple dozen rows.
//   return data.filter((product) => {
//     if (product.vendor_id && inactiveVendorIds.includes(product.vendor_id)) return false;
//     const name = product.name as { es?: string; en?: string } | null;
//     const es = name?.es?.toLowerCase() ?? "";
//     const en = name?.en?.toLowerCase() ?? "";
//     const seller = product.businesses?.name.toLowerCase() ?? "";
//     return es.includes(q) || en.includes(q) || seller.includes(q);
//   });
// }

// export async function getUserOrders(userId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("orders")
//     .select("id, order_number, status, currency, total_cents, created_at, order_items(quantity), shipments(status)")
//     .eq("user_id", userId)
//     .order("created_at", { ascending: false });

//   if (error) throw error;
//   return data;
// }

// export async function getAppSettings() {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("app_settings")
//     .select("usd_exchange_rate, free_shipping_threshold_mxn_cents, demo_payments_enabled, commission_bps")
//     .eq("id", 1)
//     .single();

//   if (error) throw error;
//   return data;
// }

// export type PromoCodeValidation =
//   | { valid: true; discountCents: number; discountType: "percentage" | "fixed" }
//   | { valid: false; reason: "not_found" | "expired" | "limit_reached" | "min_order" };

// // promo_codes is admin-only under RLS, so a customer-entered code is checked by a
// // SECURITY DEFINER function (validate_promo_code) that returns only the verdict and
// // the discount, never the table. No service-role key is needed.
// // Convention: discount_value is 0-100 for "percentage", and MXN cents for "fixed"
// // (matching every other *_cents column in this schema).
// export async function validatePromoCode(
//   rawCode: string,
//   subtotalMxnCents: number
// ): Promise<PromoCodeValidation> {
//   const supabase = await createClient();
//   const { data, error } = await supabase.rpc("validate_promo_code", {
//     p_code: rawCode,
//     p_subtotal_mxn_cents: Math.round(subtotalMxnCents),
//   });
//   if (error || !data || typeof data !== "object" || Array.isArray(data)) {
//     return { valid: false, reason: "not_found" };
//   }
//   return data as PromoCodeValidation;
// }

// export async function getOrderDetail(orderId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("orders")
//     .select(
//       "id, order_number, status, currency, subtotal_cents, shipping_cents, discount_cents, promo_code, total_cents, shipping_address_snapshot, tracking_number, created_at, user_id, order_items(id, quantity, unit_price_cents, product_name_snapshot, variant_attrs_snapshot, vendor_id, shipped_at, delivered_at, completed_at, shipment_id, tracking_number, product_variants(product_id, products(slug)))"
//     )
//     .eq("id", orderId)
//     .maybeSingle();

//   if (error) throw error;
//   return data;
// }

// export type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrderDetail>>>;
// export type ContactMessage = Database["public"]["Tables"]["contact_messages"]["Row"];

// async function getActiveBusinessesCore(client: SupabaseClient<Database>) {
//   const supabase = client;
//   const { data, error } = await supabase
//     .from("businesses")
//     .select("id, slug, name, description, logo_url, banner_url")
//     .eq("is_active", true)
//     .order("name");

//   if (error) throw error;
//   return data;
// }

// async function getBusinessBySlugCore(client: SupabaseClient<Database>, slug: string) {
//   const supabase = client;
//   const { data, error } = await supabase
//     .from("businesses")
//     .select("id, owner_id, slug, name, description, logo_url, banner_url")
//     .eq("slug", slug)
//     .eq("is_active", true)
//     .maybeSingle();

//   if (error) throw error;
//   return data;
// }

// // Cheap enough to call per PDP render — a single-row lookup by the unique
// // owner_id FK, not a join, so it stays a separate call instead of bloating
// // every product query with a business join most products don't have.
// async function getBusinessByOwnerIdCore(client: SupabaseClient<Database>, ownerId: string) {
//   const supabase = client;
//   const { data, error } = await supabase
//     .from("businesses")
//     .select("id, slug, name")
//     .eq("owner_id", ownerId)
//     .eq("is_active", true)
//     .maybeSingle();

//   if (error) throw error;
//   return data;
// }

// async function getProductsByBusinessCore(client: SupabaseClient<Database>, vendorId: string) {
//   const supabase = client;
//   const { data, error } = await supabase
//     .from("products")
//     .select(
//       "id, slug, name, base_price_mxn_cents, businesses(name, slug), product_images(url, position)"
//     )
//     .eq("vendor_id", vendorId)
//     .eq("status", "active")
//     .order("created_at", { ascending: false });

//   if (error) throw error;
//   return data;
// }

// export async function getMyBusiness() {
//   const supabase = await createClient();
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();
//   if (!user) return null;

//   const { data, error } = await supabase
//     .from("businesses")
//     .select("id, slug, name, description, logo_url, banner_url, is_active")
//     .eq("owner_id", user.id)
//     .maybeSingle();

//   if (error) throw error;
//   return data;
// }

// // The signed-in user's most recent seller application (RLS: own rows only).
// export async function getMySellerApplication() {
//   const supabase = await createClient();
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();
//   if (!user) return null;

//   const { data, error } = await supabase
//     .from("seller_applications")
//     .select("id, business_name, status, rejection_reason, created_at")
//     .eq("user_id", user.id)
//     .order("created_at", { ascending: false })
//     .limit(1)
//     .maybeSingle();

//   if (error) throw error;
//   return data;
// }

// export const MAX_COMPARE_PRODUCTS = 4;
// const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// // Products for the side-by-side comparison, in the order requested. Inactive
// // products and products of paused businesses are dropped (same rule as the
// // rest of the storefront), and ids that aren't valid UUIDs are ignored so a
// // hand-edited URL can't break the query.
// export async function getProductsForComparison(rawIds: string[]) {
//   const ids = [...new Set(rawIds.filter((id) => UUID_RE.test(id)))].slice(0, MAX_COMPARE_PRODUCTS);
//   if (ids.length === 0) return [];

//   const supabase = await createClient();
//   const [{ data, error }, inactiveVendorIds] = await Promise.all([
//     supabase
//       .from("products")
//       .select(
//         "id, slug, name, base_price_mxn_cents, vendor_id, attributes, categories(slug, name), product_images(url, position), product_variants(size, color, stock_quantity, price_override_mxn_cents), reviews(rating)"
//       )
//       .in("id", ids)
//       .eq("status", "active"),
//     getInactiveVendorIds(supabase),
//   ]);
//   if (error) throw error;

//   const visible = data.filter((p) => !p.vendor_id || !inactiveVendorIds.includes(p.vendor_id));

//   const vendorIds = [...new Set(visible.map((p) => p.vendor_id).filter((id): id is string => !!id))];
//   const businesses = vendorIds.length
//     ? (await supabase.from("businesses").select("owner_id, slug, name").in("owner_id", vendorIds)).data ?? []
//     : [];
//   const businessByOwner = new Map(businesses.map((b) => [b.owner_id, b]));

//   return ids
//     .map((id) => visible.find((p) => p.id === id))
//     .filter((p): p is NonNullable<typeof p> => !!p)
//     .map((p) => {
//       const ratingCount = p.reviews.length;
//       return {
//         ...p,
//         business: p.vendor_id ? (businessByOwner.get(p.vendor_id) ?? null) : null,
//         ratingCount,
//         ratingAvg: ratingCount ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount : null,
//       };
//     });
// }

// export type ComparedProduct = Awaited<ReturnType<typeof getProductsForComparison>>[number];

// // ---- Returns, refunds and disputes ----------------------------------------
// // All reads are RLS-scoped (buyer, the item's seller, admin); the filters below
// // only decide WHICH of the visible rows a given screen wants — a user who is both
// // a buyer and a seller sees both kinds of requests through RLS.

// const RETURN_LIST_SELECT =
//   "id, status, reason, refund_amount_cents, currency, created_at, order_id, order_items(product_name_snapshot, quantity), orders(order_number)";

// export async function getMyReturns(userId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("return_requests")
//     .select(RETURN_LIST_SELECT)
//     .eq("user_id", userId)
//     .order("created_at", { ascending: false });
//   if (error) throw error;
//   return data;
// }

// // Admin sees every request; a vendor only the ones about their own items.
// export async function getReturnsForRole(role: "admin" | "vendor", userId: string) {
//   const supabase = await createClient();
//   let query = supabase.from("return_requests").select(RETURN_LIST_SELECT);
//   if (role === "vendor") query = query.eq("vendor_id", userId);
//   const { data, error } = await query.order("created_at", { ascending: false });
//   if (error) throw error;
//   return data;
// }

// export async function getReturnDetail(id: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("return_requests")
//     .select(
//       "id, status, reason, details, decision_note, refund_amount_cents, currency, stripe_refund_id, restocked_at, created_at, order_id, user_id, vendor_id, order_items(product_name_snapshot, quantity, unit_price_cents), orders(order_number), return_messages(id, author_role, body, created_at, attachment_path)"
//     )
//     .eq("id", id)
//     .maybeSingle();
//   if (error) throw error;
//   if (!data) return data;

//   data.return_messages.sort((a, b) => a.created_at.localeCompare(b.created_at));
//   // The bucket is private: each photo is shown through a short-lived signed URL.
//   const messages = await Promise.all(
//     data.return_messages.map(async (message) => {
//       if (!message.attachment_path) return { ...message, attachment_url: null as string | null };
//       const { data: signed } = await supabase.storage
//         .from("return-attachments")
//         .createSignedUrl(message.attachment_path, 3600);
//       return { ...message, attachment_url: signed?.signedUrl ?? null };
//     })
//   );
//   return { ...data, return_messages: messages };
// }

// // For the order page: which items already have a request, and in which state.
// export async function getReturnsByOrder(orderId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("return_requests")
//     .select("id, order_item_id, status")
//     .eq("order_id", orderId);
//   if (error) throw error;
//   return new Map(data.map((r) => [r.order_item_id, r] as const));
// }

// export type ReturnListItem = Awaited<ReturnType<typeof getMyReturns>>[number];

// export type BusinessRating = { avg: number; count: number };

// // Seller rating = average of the visible reviews of the business's products
// // (business_ratings view). Businesses without reviews are simply absent.
// async function getBusinessRatingsCore(client: SupabaseClient<Database>, businessIds: string[]) {
//   const ratings = new Map<string, BusinessRating>();
//   if (businessIds.length === 0) return ratings;

//   const supabase = client;
//   const { data, error } = await supabase
//     .from("business_ratings")
//     .select("business_id, review_count, avg_rating")
//     .in("business_id", businessIds);
//   if (error) throw error;

//   for (const row of data) {
//     if (row.business_id && row.avg_rating !== null && row.review_count) {
//       ratings.set(row.business_id, { avg: Number(row.avg_rating), count: row.review_count });
//     }
//   }
//   return ratings;
// }

// // ---- Questions and answers -------------------------------------------------

// // Public list for a product page (RLS already hides moderated questions).
// export async function getProductQuestions(productId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("product_questions")
//     .select("id, question, answer, answered_at, created_at, user_id")
//     .eq("product_id", productId)
//     .order("created_at", { ascending: false })
//     .limit(50);
//   if (error) throw error;
//   return data;
// }

// // The signed-in visitor and their role, or null. One cheap profile lookup.
// export async function getViewer() {
//   const supabase = await createClient();
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();
//   if (!user) return null;
//   const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
//   return { id: user.id, role: (profile?.role ?? "customer") as "admin" | "vendor" | "customer" };
// }

// // Inbox: an admin sees every question (hidden ones too); a vendor the questions
// // about their own products. Unanswered ones first.
// export async function getQuestionsForRole(role: "admin" | "vendor", userId: string) {
//   const supabase = await createClient();
//   let query = supabase
//     .from("product_questions")
//     .select(
//       "id, question, answer, answered_at, created_at, is_hidden, products!inner(name, slug, vendor_id)"
//     );
//   if (role === "vendor") query = query.eq("products.vendor_id", userId);
//   const { data, error } = await query.order("created_at", { ascending: false }).limit(200);
//   if (error) throw error;
//   return [...data].sort((a, b) => Number(!!a.answer) - Number(!!b.answer));
// }

// // The signed-in user's shipping addresses, default first (RLS: own rows only).
// export async function getMyAddresses(userId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("addresses")
//     .select("id, label, recipient_name, phone, line1, line2, city, state, postal_code, country, is_default")
//     .eq("user_id", userId)
//     .eq("type", "shipping")
//     .order("is_default", { ascending: false })
//     .order("created_at", { ascending: false });
//   if (error) throw error;
//   return data;
// }

// // The signed-in user's own data requests (RLS: own rows only).
// export async function getMyDataRequests(userId: string) {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from("data_requests")
//     .select("id, kind, status, admin_note, created_at, resolved_at")
//     .eq("user_id", userId)
//     .order("created_at", { ascending: false });
//   if (error) throw error;
//   return data;
// }

// // ---------------------------------------------------------------------------------------
// // Public catalog reads, each in two flavours that share one implementation: the plain one
// // (uses the visitor's session, as before) and getCachedX (cookie-free client, kept for a
// // short time). The pages that anyone can open use the cached ones.
// type WithoutClient<F> = F extends (client: SupabaseClient<Database>, ...args: infer A) => infer R
//   ? (...args: A) => R
//   : never;

// function cachedPublic<A extends unknown[], R>(
//   name: string,
//   fn: (client: SupabaseClient<Database>, ...args: A) => Promise<R>,
//   revalidate = 60
// ) {
//   return unstable_cache(async (...args: A) => fn(createPublicClient(), ...args), [name], {
//     revalidate,
//     tags: ["catalog"],
//   });
// }

// export const getProductsByCategory: WithoutClient<typeof getProductsByCategoryCore> = async (...args) =>
//   getProductsByCategoryCore(await createClient(), ...args);
// export const getCachedProductsByCategory = cachedPublic("products-by-category", getProductsByCategoryCore);

// export const getProductBySlug: WithoutClient<typeof getProductBySlugCore> = async (...args) =>
//   getProductBySlugCore(await createClient(), ...args);
// // stock numbers live in this record, so it is kept for a shorter time; checkout re-checks stock
// export const getCachedProductBySlug = cachedPublic("product-by-slug", getProductBySlugCore, 30);

// export const getRelatedProducts: WithoutClient<typeof getRelatedProductsCore> = async (...args) =>
//   getRelatedProductsCore(await createClient(), ...args);
// export const getCachedRelatedProducts = cachedPublic("related-products", getRelatedProductsCore);

// export const getSimilarFromOtherBusinesses: WithoutClient<typeof getSimilarFromOtherBusinessesCore> = async (
//   ...args
// ) => getSimilarFromOtherBusinessesCore(await createClient(), ...args);
// export const getCachedSimilarFromOtherBusinesses = cachedPublic(
//   "similar-other-businesses",
//   getSimilarFromOtherBusinessesCore
// );

// export const getSameModelFromOtherBusinesses: WithoutClient<typeof getSameModelFromOtherBusinessesCore> = async (
//   ...args
// ) => getSameModelFromOtherBusinessesCore(await createClient(), ...args);
// export const getCachedSameModelFromOtherBusinesses = cachedPublic(
//   "same-model-other-businesses",
//   getSameModelFromOtherBusinessesCore
// );

// export const getBusinessByOwnerId: WithoutClient<typeof getBusinessByOwnerIdCore> = async (...args) =>
//   getBusinessByOwnerIdCore(await createClient(), ...args);
// export const getCachedBusinessByOwnerId = cachedPublic("business-by-owner", getBusinessByOwnerIdCore);

// export const searchProducts: WithoutClient<typeof searchProductsCore> = async (...args) =>
//   searchProductsCore(await createClient(), ...args);
// export const getCachedSearchProducts = cachedPublic("search-products", searchProductsCore);

// export async function getBusinessRatings(businessIds: string[]) {
//   return getBusinessRatingsCore(await createClient(), businessIds);
// }

// // A Map does not survive the cache (it is stored as JSON), so the cached function returns
// // the entries and they are turned back into a Map here.
// const cachedRatingEntries = cachedPublic("business-ratings", async (client, businessIds: string[]) => [
//   ...(await getBusinessRatingsCore(client, businessIds)).entries(),
// ]);
// export async function getCachedBusinessRatings(businessIds: string[]) {
//   return new Map(await cachedRatingEntries([...businessIds].sort()));
// }

// // Business pages: same two flavours as the rest of the public catalog.
// export const getActiveBusinesses: WithoutClient<typeof getActiveBusinessesCore> = async (...args) =>
//   getActiveBusinessesCore(await createClient(), ...args);
// export const getCachedActiveBusinesses = cachedPublic("active-businesses", getActiveBusinessesCore);

// export const getBusinessBySlug: WithoutClient<typeof getBusinessBySlugCore> = async (...args) =>
//   getBusinessBySlugCore(await createClient(), ...args);
// export const getCachedBusinessBySlug = cachedPublic("business-by-slug", getBusinessBySlugCore);

// export const getProductsByBusiness: WithoutClient<typeof getProductsByBusinessCore> = async (...args) =>
//   getProductsByBusinessCore(await createClient(), ...args);
// export const getCachedProductsByBusiness = cachedPublic("products-by-business", getProductsByBusinessCore);


import { unstable_cache } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { escapeLike, normalizeModelCode } from "@/lib/model-code";

// Deactivating a business ("Activo" off in /admin/negocios) is the only
// pause control an admin has over a seller — it has to actually hide that
// vendor's products from every general listing, not just their storefront
// page, or the checkbox lies about what it does. businesses is publicly
// readable, so this needs no service-role client.
async function getInactiveVendorIds(supabase: SupabaseClient<Database>) {
  const { data, error } = await supabase.from("businesses").select("owner_id").eq("is_active", false);
  if (error) throw error;
  return data.map((b) => b.owner_id);
}

// PostgREST's `in` filter (and its negation) needs a non-empty list, so every
// call site guards on inactiveVendorIds.length before applying this.
function inactiveVendorFilter(inactiveVendorIds: string[]) {
  return `(${inactiveVendorIds.join(",")})`;
}

export type ProductRating = { avg: number; count: number };

// Adds the average rating and review count of each product (product_ratings view).
// If the view can't be read for any reason the products simply come back without a rating.
async function withProductRatings<T extends { id: string }>(
  client: SupabaseClient<Database>,
  products: T[]
): Promise<(T & { rating: ProductRating | null })[]> {
  const ids = [...new Set(products.map((product) => product.id))];
  const ratings = new Map<string, ProductRating>();

  if (ids.length > 0) {
    const { data } = await client
      .from("product_ratings")
      .select("product_id, review_count, avg_rating")
      .in("product_id", ids);
    for (const row of data ?? []) {
      if (row.product_id && row.avg_rating !== null && row.review_count) {
        ratings.set(row.product_id, { avg: Number(row.avg_rating), count: row.review_count });
      }
    }
  }

  return products.map((product) => ({ ...product, rating: ratings.get(product.id) ?? null }));
}

export async function getCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, position")
    .order("position");

  if (error) throw error;
  return data;
}

export async function getCategoryShowcases(client?: SupabaseClient<Database>) {
  const supabase = client ?? (await createClient());
  const { data, error } = await supabase
    .from("categories")
    .select(
      "id, slug, name, position, products(status, created_at, product_images(url, position))"
    )
    .order("position");

  if (error) throw error;

  return data.map((category) => {
    const activeProducts = category.products
      .filter((product) => product.status === "active")
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    const image = activeProducts[0]?.product_images
      ?.slice()
      .sort((a, b) => a.position - b.position)[0];

    return {
      id: category.id,
      slug: category.slug,
      name: category.name,
      imageUrl: image?.url ?? null,
      productCount: activeProducts.length,
    };
  });
}

export async function getFeaturedProducts(limit = 8, client?: SupabaseClient<Database>) {
  const supabase = client ?? (await createClient());
  const inactiveVendorIds = await getInactiveVendorIds(supabase);

  let query = supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, category_id, businesses(name, slug), product_images(url, position)"
    )
    .eq("status", "active")
    .eq("is_featured", true);
  if (inactiveVendorIds.length > 0) {
    query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
  }

  const { data, error } = await query.order("created_at", { ascending: false }).limit(limit);

  if (error) throw error;
  return data;
}

// Products on offer: they have a reference ("before") price set.
export async function getDealProducts(limit = 8, client?: SupabaseClient<Database>) {
  const supabase = client ?? (await createClient());
  const inactiveVendorIds = await getInactiveVendorIds(supabase);

  let query = supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, businesses(name, slug), product_images(url, position)"
    )
    .eq("status", "active")
    .not("compare_at_price_mxn_cents", "is", null);
  if (inactiveVendorIds.length > 0) {
    query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
  }

  const { data, error } = await query.order("created_at", { ascending: false }).limit(limit);

  if (error) throw error;
  return data;
}

async function getProductsByCategoryCore(client: SupabaseClient<Database>, categorySlug: string) {
  const supabase = client;
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id, slug, name")
    .eq("slug", categorySlug)
    .single();

  if (categoryError) throw categoryError;

  const inactiveVendorIds = await getInactiveVendorIds(supabase);
  let productsQuery = supabase
    .from("products")
    .select(
      "id, slug, name, description_short, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, attributes, created_at, businesses(name, slug), product_images(url, position), product_variants(id, size, color, stock_quantity)"
    )
    .eq("category_id", category.id)
    .eq("status", "active");
  if (inactiveVendorIds.length > 0) {
    productsQuery = productsQuery.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
  }

  const { data: products, error: productsError } = await productsQuery.order("created_at", {
    ascending: false,
  });

  if (productsError) throw productsError;

  return { category, products };
}

export async function getNewArrivals(limit = 8, client?: SupabaseClient<Database>) {
  const supabase = client ?? (await createClient());
  const inactiveVendorIds = await getInactiveVendorIds(supabase);

  let query = supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, businesses(name, slug), product_images(url, position)"
    )
    .eq("status", "active");
  if (inactiveVendorIds.length > 0) {
    query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
  }

  const { data, error } = await query.order("created_at", { ascending: false }).limit(limit);

  if (error) throw error;
  return data;
}

export async function getBestSellers(limit = 8, client?: SupabaseClient<Database>) {
  // Sitewide sales ranking from a SECURITY DEFINER function that returns only
  // product ids and unit counts (no orders, no customers), so the storefront
  // needs no service-role key. Orders that were refunded or cancelled don't count.
  const supabase = client ?? (await createClient());
  const { data: ranking, error } = await supabase.rpc("best_selling_product_ids", { p_limit: limit });
  if (error) throw error;

  const topProductIds = (ranking ?? []).map((row) => row.product_id);
  if (topProductIds.length === 0) return [];

  const inactiveVendorIds = await getInactiveVendorIds(supabase);
  let productsQuery = supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, businesses(name, slug), product_images(url, position)"
    )
    .in("id", topProductIds)
    .eq("status", "active");
  if (inactiveVendorIds.length > 0) {
    productsQuery = productsQuery.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
  }

  const { data: products, error: productsError } = await productsQuery;

  if (productsError) throw productsError;

  const order = new Map(topProductIds.map((id, index) => [id, index]));
  return [...products].sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

// Stores shown on the home page: the ones with the most reviews first.
export async function getFeaturedBusinesses(limit = 3, client?: SupabaseClient<Database>) {
  const supabase = client ?? (await createClient());
  const { data, error } = await supabase
    .from("businesses")
    .select("id, slug, name, description, tagline, seller_type, verified_at, city, state, is_official")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(12);
  if (error) throw error;

  const ratings = await getBusinessRatingsCore(supabase, data.map((business) => business.id));
  return data
    .map((business) => ({ ...business, rating: ratings.get(business.id) ?? null }))
    .sort((a, b) => (b.rating?.count ?? 0) - (a.rating?.count ?? 0))
    .slice(0, limit);
}

// ---------------------------------------------------------------------------------------
// Cached public reads. The home page and the header used to hit Supabase on every visit
// (several round trips, one after another). The catalog changes rarely, so it is kept for a
// minute and refreshed in the background; admin actions that change products, images or
// businesses call revalidateTag("catalog") so a change shows up right away. Prices on cards
// are display-only: checkout always recomputes them from the database.
export const getHomeData = unstable_cache(
  async () => {
    const client = createPublicClient();
    const [showcases, featured, arrivals, best, dealProducts, stores, usedResult] = await Promise.all([
      getCategoryShowcases(client),
      getFeaturedProducts(8, client),
      getNewArrivals(8, client),
      getBestSellers(8, client),
      getDealProducts(8, client),
      getFeaturedBusinesses(3, client),
      client.from("products").select("id", { count: "exact", head: true }).eq("status", "active").eq("item_condition", "used"),
    ]);
    const usedCount = usedResult.count ?? 0;
    const [featuredProducts, newArrivals, bestSellers, deals] = await Promise.all([
      withProductRatings(client, featured),
      withProductRatings(client, arrivals),
      withProductRatings(client, best),
      withProductRatings(client, dealProducts),
    ]);
    return { showcases, featuredProducts, newArrivals, bestSellers, deals, stores, usedCount };
  },
  ["home-data-v3"],
  { revalidate: 60, tags: ["catalog"] }
);

export const getCachedCategories = unstable_cache(
  async () => {
    const { data, error } = await createPublicClient()
      .from("categories")
      .select("id, slug, name, position")
      .order("position");
    if (error) throw error;
    return data;
  },
  ["categories-v1"],
  { revalidate: 300, tags: ["catalog"] }
);

// Only for what is DISPLAYED (the exchange rate shown in the price switcher). Anything that
// charges money keeps using getAppSettings, which always reads the live row.
export const getCachedAppSettings = unstable_cache(
  async () => {
    const { data, error } = await createPublicClient()
      .from("app_settings")
      .select("usd_exchange_rate, free_shipping_threshold_mxn_cents, demo_payments_enabled")
      .eq("id", 1)
      .single();
    if (error) throw error;
    return data;
  },
  ["app-settings-v1"],
  { revalidate: 60, tags: ["app-settings"] }
);

async function getProductBySlugCore(client: SupabaseClient<Database>, slug: string) {
  const supabase = client;
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, description_short, description_long, base_price_mxn_cents, item_condition, condition_note, compare_at_price_mxn_cents, category_id, vendor_id, attributes, categories(slug, name), product_images(id, url, alt_text, position, variant_id), product_variants(id, sku, size, color, stock_quantity, low_stock_threshold, price_override_mxn_cents)"
    )
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  if (error) throw error;
  return data;
}

async function getRelatedProductsCore(
  client: SupabaseClient<Database>,
  categoryId: string | null,
  excludeProductId: string,
  limit = 4
) {
  if (!categoryId) return [];

  const supabase = client;
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, businesses(name, slug), product_images(url, position)"
    )
    .eq("category_id", categoryId)
    .eq("status", "active")
    .neq("id", excludeProductId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

// Products in the same category sold by OTHER businesses, cheapest first, for the
// "compare with other businesses" block. Products have no shared catalogue id
// (see getSameModelFromOtherBusinesses for the exact same item), so "similar" means
// same category and a different seller.
async function getSimilarFromOtherBusinessesCore(
  client: SupabaseClient<Database>,
  categoryId: string | null,
  excludeProductId: string,
  vendorId: string | null,
  limit = 3
) {
  if (!categoryId) return [];

  const supabase = client;
  const inactiveVendorIds = await getInactiveVendorIds(supabase);

  let query = supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, businesses(name, slug), product_images(url, position)"
    )
    .eq("category_id", categoryId)
    .eq("status", "active")
    .neq("id", excludeProductId);

  // PostgREST's neq drops NULL vendors, so spell the "different seller" rule out.
  query = vendorId
    ? query.or(`vendor_id.is.null,vendor_id.neq.${vendorId}`)
    : query.not("vendor_id", "is", null);

  if (inactiveVendorIds.length > 0) {
    query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
  }

  const { data, error } = await query.order("base_price_mxn_cents", { ascending: true }).limit(limit);
  if (error) throw error;
  return data;
}

// Products with the SAME model code (the `modelo` attribute) sold by other
// businesses, cheapest first: the exact same item, not just a similar one.
async function getSameModelFromOtherBusinessesCore(
  client: SupabaseClient<Database>,
  modelCode: unknown,
  excludeProductId: string,
  vendorId: string | null,
  limit = 4
) {
  const model = normalizeModelCode(modelCode);
  if (!model) return [];

  const supabase = client;
  const inactiveVendorIds = await getInactiveVendorIds(supabase);

  let query = supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, businesses(name, slug), product_images(url, position)"
    )
    .eq("status", "active")
    .neq("id", excludeProductId)
    .ilike("attributes->>modelo", escapeLike(model));

  query = vendorId
    ? query.or(`vendor_id.is.null,vendor_id.neq.${vendorId}`)
    : query.not("vendor_id", "is", null);

  if (inactiveVendorIds.length > 0) {
    query = query.not("vendor_id", "in", inactiveVendorFilter(inactiveVendorIds));
  }

  const { data, error } = await query.order("base_price_mxn_cents", { ascending: true }).limit(limit);
  if (error) throw error;
  return data;
}

export type TrackedShipment = {
  id: string;
  status: string;
  carrier: string | null;
  tracking_number: string | null;
  sellerName: string | null;
  /** What the customer rated this shipment, once closed. */
  rating?: { rating: number; comment: string | null } | null;
  /** Something the customer should know: a pause, a delay, a failed attempt or a damaged package. */
  notice?: { kind: "paused" | "delay" | "failed_attempt" | "damaged"; until: string | null } | null;
  steps: { step_order: number; status: string; at: string | null; done: boolean }[];
};

// Every shipment of an order with its timeline (real times for what happened, projected
// times for what is left) and any notice. The database decides who may read it.
export async function getOrderTracking(orderId: string): Promise<TrackedShipment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("order_tracking", { p_order: orderId });
  if (error || !Array.isArray(data)) return [];
  return data as unknown as TrackedShipment[];
}

// Tracking for a guest: the order's secret token (from the confirmation link) is the proof.
export async function getOrderTrackingByToken(orderId: string, token: string): Promise<TrackedShipment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("order_tracking", { p_order: orderId, p_token: token });
  if (error || !Array.isArray(data)) return [];
  return data as unknown as TrackedShipment[];
}

export async function getWishlistProducts(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wishlists")
    .select(
      "product_id, products(id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, status, businesses(name, slug), product_images(url, position))"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data
    .map((row) => row.products)
    .filter((product): product is NonNullable<typeof product> => Boolean(product))
    .filter((product) => product.status === "active");
}

export async function getVariantsForCheckout(variantIds: string[]) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("product_variants")
    .select(
      "id, size, color, stock_quantity, price_override_mxn_cents, product_id, products(name, base_price_mxn_cents, status)"
    )
    .in("id", variantIds);

  if (error) throw error;
  return data;
}

export async function getProductReviews(productId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id, rating, title, comment, is_verified_purchase, created_at, profiles(full_name)")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export type ReviewEligibility = "anonymous" | "already_reviewed" | "not_purchased" | "can_review";

// Whether the current visitor may review this product. The database enforces the
// same rule on insert (reviews_insert_buyers); this only decides what to show.
// Both lookups go through RLS: a user can read their own orders and public reviews.
export async function getReviewEligibility(productId: string): Promise<ReviewEligibility> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "anonymous";

  const [{ data: existing }, { data: purchases }] = await Promise.all([
    supabase
      .from("reviews")
      .select("id")
      .eq("product_id", productId)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("order_items")
      .select("id, orders!inner(user_id, status), product_variants!inner(product_id)")
      .eq("product_variants.product_id", productId)
      .eq("orders.user_id", user.id)
      .in("orders.status", ["paid", "fulfilled", "completed"])
      // the customer has to confirm the delivery before reviewing
      .not("completed_at", "is", null)
      .limit(1),
  ]);

  if (existing) return "already_reviewed";
  return purchases && purchases.length > 0 ? "can_review" : "not_purchased";
}

// An empty query returns the whole catalog: it backs the "all products" page and its filters.
async function searchProductsCore(client: SupabaseClient<Database>, query: string) {
  const q = query.trim().toLowerCase();

  const supabase = client;
  const [{ data, error }, inactiveVendorIds] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, vendor_id, businesses(name, slug, is_official), product_images(url, position)"
      )
      .eq("status", "active")
      .order("created_at", { ascending: false }),
    getInactiveVendorIds(supabase),
  ]);

  if (error) throw error;

  // The catalog is small enough that filtering in JS (matching either
  // locale's name, or the seller's business name) is simpler and more forgiving than fighting Postgres
  // JSONB operators through the query builder for a couple dozen rows.
  const matches = data.filter((product) => {
    if (product.vendor_id && inactiveVendorIds.includes(product.vendor_id)) return false;
    if (!q) return true;
    const name = product.name as { es?: string; en?: string } | null;
    const es = name?.es?.toLowerCase() ?? "";
    const en = name?.en?.toLowerCase() ?? "";
    const seller = product.businesses?.name.toLowerCase() ?? "";
    return es.includes(q) || en.includes(q) || seller.includes(q);
  });
  return withProductRatings(client, matches);
}

export async function getUserOrders(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("id, order_number, status, currency, total_cents, created_at, order_items(quantity), shipments(status)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getAppSettings() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("app_settings")
    .select("usd_exchange_rate, free_shipping_threshold_mxn_cents, demo_payments_enabled, commission_bps")
    .eq("id", 1)
    .single();

  if (error) throw error;
  return data;
}

export type PromoCodeValidation =
  | { valid: true; discountCents: number; discountType: "percentage" | "fixed" }
  | { valid: false; reason: "not_found" | "expired" | "limit_reached" | "min_order" };

// promo_codes is admin-only under RLS, so a customer-entered code is checked by a
// SECURITY DEFINER function (validate_promo_code) that returns only the verdict and
// the discount, never the table. No service-role key is needed.
// Convention: discount_value is 0-100 for "percentage", and MXN cents for "fixed"
// (matching every other *_cents column in this schema).
export async function validatePromoCode(
  rawCode: string,
  subtotalMxnCents: number
): Promise<PromoCodeValidation> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("validate_promo_code", {
    p_code: rawCode,
    p_subtotal_mxn_cents: Math.round(subtotalMxnCents),
  });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) {
    return { valid: false, reason: "not_found" };
  }
  return data as PromoCodeValidation;
}

/**
 * Like validatePromoCode, but also accepts a store coupon, which only discounts the part of the cart
 * that belongs to its store. `lines` is the cart as MXN amounts per seller (null = Omnara's own store).
 */
export async function validateCoupon(
  rawCode: string,
  lines: { vendorId: string | null; amountMxnCents: number }[]
): Promise<PromoCodeValidation | { valid: false; reason: "wrong_store" }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("validate_coupon", {
    p_code: rawCode,
    p_lines: lines.map((line) => ({ vendor_id: line.vendorId, amount_mxn: Math.round(line.amountMxnCents) })),
  });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) {
    return { valid: false, reason: "not_found" };
  }
  return data as PromoCodeValidation;
}

export async function getOrderDetail(orderId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, status, currency, subtotal_cents, shipping_cents, discount_cents, promo_code, total_cents, shipping_address_snapshot, tracking_number, created_at, user_id, order_items(id, quantity, unit_price_cents, product_name_snapshot, variant_attrs_snapshot, vendor_id, shipped_at, delivered_at, completed_at, shipment_id, tracking_number, product_variants(product_id, products(slug)))"
    )
    .eq("id", orderId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrderDetail>>>;
export type ContactMessage = Database["public"]["Tables"]["contact_messages"]["Row"];

async function getActiveBusinessesCore(client: SupabaseClient<Database>) {
  const supabase = client;
  const { data, error } = await supabase
    .from("businesses")
    .select("id, slug, name, description, logo_url, banner_url, tagline, seller_type, verified_at, city, state, is_official")
    .eq("is_active", true)
    .order("name");

  if (error) throw error;
  return data;
}

async function getBusinessBySlugCore(client: SupabaseClient<Database>, slug: string) {
  const supabase = client;
  const { data, error } = await supabase
    .from("businesses")
    .select(
      "id, owner_id, slug, name, description, logo_url, banner_url, tagline, seller_type, verified_at, city, state, is_official, website_url, shipping_cost_mxn_cents, shipping_prep_days_min, shipping_prep_days_max, return_window_days, return_shipping_paid_by"
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  return data;
}

// Cheap enough to call per PDP render — a single-row lookup by the unique
// owner_id FK, not a join, so it stays a separate call instead of bloating
// every product query with a business join most products don't have.
async function getBusinessByOwnerIdCore(client: SupabaseClient<Database>, ownerId: string) {
  const supabase = client;
  const { data, error } = await supabase
    .from("businesses")
    .select(
      "id, slug, name, description, tagline, seller_type, verified_at, city, state, is_official, shipping_cost_mxn_cents, shipping_prep_days_min, shipping_prep_days_max, return_window_days, return_shipping_paid_by"
    )
    .eq("owner_id", ownerId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function getProductsByBusinessCore(client: SupabaseClient<Database>, vendorId: string) {
  const supabase = client;
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, base_price_mxn_cents, item_condition, compare_at_price_mxn_cents, created_at, businesses(name, slug), product_images(url, position)"
    )
    .eq("vendor_id", vendorId)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return withProductRatings(supabase, data);
}

export async function getMyBusiness() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("businesses")
    .select(
      "id, slug, name, description, logo_url, banner_url, is_active, tagline, seller_type, verified_at, city, state, is_official, website_url, shipping_cost_mxn_cents, shipping_prep_days_min, shipping_prep_days_max, return_window_days, return_shipping_paid_by"
    )
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

// ---- Following stores -----------------------------------------------------------------

export async function getBusinessFollowersCount(businessId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("business_followers_count", { p_business_id: businessId });
  if (error || typeof data !== "number") return 0;
  return data;
}

// Whether the visitor is signed in and already follows the store (RLS: own rows only).
export async function getFollowState(businessId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { signedIn: false, following: false };

  const { data } = await supabase
    .from("business_follows")
    .select("business_id")
    .eq("business_id", businessId)
    .eq("user_id", user.id)
    .maybeSingle();
  return { signedIn: true, following: Boolean(data) };
}

// Median time (in hours) the store takes to answer buyers' questions; null if it has no
// answered questions yet.
export async function getBusinessResponseHours(ownerId: string): Promise<number | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("product_questions")
    .select("created_at, answered_at, products!inner(vendor_id)")
    .eq("products.vendor_id", ownerId)
    .not("answered_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !data || data.length === 0) return null;

  const hours = data
    .map((row) => (new Date(row.answered_at as string).getTime() - new Date(row.created_at).getTime()) / 36e5)
    .filter((value) => value >= 0)
    .sort((a, b) => a - b);
  if (hours.length === 0) return null;
  return hours[Math.floor(hours.length / 2)];
}

// The signed-in user's most recent seller application (RLS: own rows only).
export async function getMySellerApplication() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("seller_applications")
    .select("id, business_name, status, rejection_reason, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export const MAX_COMPARE_PRODUCTS = 4;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Products for the side-by-side comparison, in the order requested. Inactive
// products and products of paused businesses are dropped (same rule as the
// rest of the storefront), and ids that aren't valid UUIDs are ignored so a
// hand-edited URL can't break the query.
export async function getProductsForComparison(rawIds: string[]) {
  const ids = [...new Set(rawIds.filter((id) => UUID_RE.test(id)))].slice(0, MAX_COMPARE_PRODUCTS);
  if (ids.length === 0) return [];

  const supabase = await createClient();
  const [{ data, error }, inactiveVendorIds] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, slug, name, base_price_mxn_cents, vendor_id, attributes, categories(slug, name), product_images(url, position), product_variants(size, color, stock_quantity, price_override_mxn_cents), reviews(rating)"
      )
      .in("id", ids)
      .eq("status", "active"),
    getInactiveVendorIds(supabase),
  ]);
  if (error) throw error;

  const visible = data.filter((p) => !p.vendor_id || !inactiveVendorIds.includes(p.vendor_id));

  const vendorIds = [...new Set(visible.map((p) => p.vendor_id).filter((id): id is string => !!id))];
  const businesses = vendorIds.length
    ? (await supabase.from("businesses").select("owner_id, slug, name").in("owner_id", vendorIds)).data ?? []
    : [];
  const businessByOwner = new Map(businesses.map((b) => [b.owner_id, b]));

  return ids
    .map((id) => visible.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .map((p) => {
      const ratingCount = p.reviews.length;
      return {
        ...p,
        business: p.vendor_id ? (businessByOwner.get(p.vendor_id) ?? null) : null,
        ratingCount,
        ratingAvg: ratingCount ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount : null,
      };
    });
}

export type ComparedProduct = Awaited<ReturnType<typeof getProductsForComparison>>[number];

// ---- Returns, refunds and disputes ----------------------------------------
// All reads are RLS-scoped (buyer, the item's seller, admin); the filters below
// only decide WHICH of the visible rows a given screen wants — a user who is both
// a buyer and a seller sees both kinds of requests through RLS.

const RETURN_LIST_SELECT =
  "id, status, reason, refund_amount_cents, currency, created_at, order_id, order_items(product_name_snapshot, quantity), orders(order_number)";

export async function getMyReturns(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("return_requests")
    .select(RETURN_LIST_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// Admin sees every request; a vendor only the ones about their own items.
export async function getReturnsForRole(role: "admin" | "vendor", userId: string) {
  const supabase = await createClient();
  let query = supabase.from("return_requests").select(RETURN_LIST_SELECT);
  if (role === "vendor") query = query.eq("vendor_id", userId);
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getReturnDetail(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("return_requests")
    .select(
      "id, status, reason, details, decision_note, refund_amount_cents, currency, stripe_refund_id, restocked_at, created_at, order_id, user_id, vendor_id, order_items(product_name_snapshot, quantity, unit_price_cents), orders(order_number), return_messages(id, author_role, body, created_at, attachment_path)"
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return data;

  data.return_messages.sort((a, b) => a.created_at.localeCompare(b.created_at));
  // The bucket is private: each photo is shown through a short-lived signed URL.
  const messages = await Promise.all(
    data.return_messages.map(async (message) => {
      if (!message.attachment_path) return { ...message, attachment_url: null as string | null };
      const { data: signed } = await supabase.storage
        .from("return-attachments")
        .createSignedUrl(message.attachment_path, 3600);
      return { ...message, attachment_url: signed?.signedUrl ?? null };
    })
  );
  return { ...data, return_messages: messages };
}

// For the order page: which items already have a request, and in which state.
export async function getReturnsByOrder(orderId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("return_requests")
    .select("id, order_item_id, status")
    .eq("order_id", orderId);
  if (error) throw error;
  return new Map(data.map((r) => [r.order_item_id, r] as const));
}

export type ReturnListItem = Awaited<ReturnType<typeof getMyReturns>>[number];

export type BusinessRating = { avg: number; count: number };

// Seller rating = average of the visible reviews of the business's products
// (business_ratings view). Businesses without reviews are simply absent.
async function getBusinessRatingsCore(client: SupabaseClient<Database>, businessIds: string[]) {
  const ratings = new Map<string, BusinessRating>();
  if (businessIds.length === 0) return ratings;

  const supabase = client;
  const { data, error } = await supabase
    .from("business_ratings")
    .select("business_id, review_count, avg_rating")
    .in("business_id", businessIds);
  if (error) throw error;

  for (const row of data) {
    if (row.business_id && row.avg_rating !== null && row.review_count) {
      ratings.set(row.business_id, { avg: Number(row.avg_rating), count: row.review_count });
    }
  }
  return ratings;
}

// ---- Questions and answers -------------------------------------------------

// Public list for a product page (RLS already hides moderated questions).
export async function getProductQuestions(productId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("product_questions")
    .select("id, question, answer, answered_at, created_at, user_id")
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return data;
}

// The signed-in visitor and their role, or null. One cheap profile lookup.
export async function getViewer() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return { id: user.id, role: (profile?.role ?? "customer") as "admin" | "vendor" | "customer" };
}

// Inbox: an admin sees every question (hidden ones too); a vendor the questions
// about their own products. Unanswered ones first.
export async function getQuestionsForRole(role: "admin" | "vendor", userId: string) {
  const supabase = await createClient();
  let query = supabase
    .from("product_questions")
    .select(
      "id, question, answer, answered_at, created_at, is_hidden, products!inner(name, slug, vendor_id)"
    );
  if (role === "vendor") query = query.eq("products.vendor_id", userId);
  const { data, error } = await query.order("created_at", { ascending: false }).limit(200);
  if (error) throw error;
  return [...data].sort((a, b) => Number(!!a.answer) - Number(!!b.answer));
}

// The signed-in user's shipping addresses, default first (RLS: own rows only).
export async function getMyAddresses(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("addresses")
    .select("id, label, recipient_name, phone, line1, line2, city, state, postal_code, country, is_default")
    .eq("user_id", userId)
    .eq("type", "shipping")
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// The signed-in user's own data requests (RLS: own rows only).
export async function getMyDataRequests(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("data_requests")
    .select("id, kind, status, admin_note, created_at, resolved_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// ---------------------------------------------------------------------------------------
// Public catalog reads, each in two flavours that share one implementation: the plain one
// (uses the visitor's session, as before) and getCachedX (cookie-free client, kept for a
// short time). The pages that anyone can open use the cached ones.
type WithoutClient<F> = F extends (client: SupabaseClient<Database>, ...args: infer A) => infer R
  ? (...args: A) => R
  : never;

function cachedPublic<A extends unknown[], R>(
  name: string,
  fn: (client: SupabaseClient<Database>, ...args: A) => Promise<R>,
  revalidate = 60
) {
  return unstable_cache(async (...args: A) => fn(createPublicClient(), ...args), [name], {
    revalidate,
    tags: ["catalog"],
  });
}

export const getProductsByCategory: WithoutClient<typeof getProductsByCategoryCore> = async (...args) =>
  getProductsByCategoryCore(await createClient(), ...args);
export const getCachedProductsByCategory = cachedPublic("products-by-category-v2", getProductsByCategoryCore);

export const getProductBySlug: WithoutClient<typeof getProductBySlugCore> = async (...args) =>
  getProductBySlugCore(await createClient(), ...args);
// stock numbers live in this record, so it is kept for a shorter time; checkout re-checks stock
export const getCachedProductBySlug = cachedPublic("product-by-slug-v2", getProductBySlugCore, 30);

export const getRelatedProducts: WithoutClient<typeof getRelatedProductsCore> = async (...args) =>
  getRelatedProductsCore(await createClient(), ...args);
export const getCachedRelatedProducts = cachedPublic("related-products-v2", getRelatedProductsCore);

export const getSimilarFromOtherBusinesses: WithoutClient<typeof getSimilarFromOtherBusinessesCore> = async (
  ...args
) => getSimilarFromOtherBusinessesCore(await createClient(), ...args);
export const getCachedSimilarFromOtherBusinesses = cachedPublic(
  "similar-other-businesses-v2",
  getSimilarFromOtherBusinessesCore
);

export const getSameModelFromOtherBusinesses: WithoutClient<typeof getSameModelFromOtherBusinessesCore> = async (
  ...args
) => getSameModelFromOtherBusinessesCore(await createClient(), ...args);
export const getCachedSameModelFromOtherBusinesses = cachedPublic(
  "same-model-other-businesses-v2",
  getSameModelFromOtherBusinessesCore
);

export const getBusinessByOwnerId: WithoutClient<typeof getBusinessByOwnerIdCore> = async (...args) =>
  getBusinessByOwnerIdCore(await createClient(), ...args);
export const getCachedBusinessByOwnerId = cachedPublic("business-by-owner-v2", getBusinessByOwnerIdCore);

export const searchProducts: WithoutClient<typeof searchProductsCore> = async (...args) =>
  searchProductsCore(await createClient(), ...args);
export const getCachedSearchProducts = cachedPublic("search-products-v3", searchProductsCore);

export async function getBusinessRatings(businessIds: string[]) {
  return getBusinessRatingsCore(await createClient(), businessIds);
}

// A Map does not survive the cache (it is stored as JSON), so the cached function returns
// the entries and they are turned back into a Map here.
const cachedRatingEntries = cachedPublic("business-ratings", async (client, businessIds: string[]) => [
  ...(await getBusinessRatingsCore(client, businessIds)).entries(),
]);
export async function getCachedBusinessRatings(businessIds: string[]) {
  return new Map(await cachedRatingEntries([...businessIds].sort()));
}

// Business pages: same two flavours as the rest of the public catalog.
export const getActiveBusinesses: WithoutClient<typeof getActiveBusinessesCore> = async (...args) =>
  getActiveBusinessesCore(await createClient(), ...args);
export const getCachedActiveBusinesses = cachedPublic("active-businesses-v2", getActiveBusinessesCore);

export const getBusinessBySlug: WithoutClient<typeof getBusinessBySlugCore> = async (...args) =>
  getBusinessBySlugCore(await createClient(), ...args);
export const getCachedBusinessBySlug = cachedPublic("business-by-slug-v3", getBusinessBySlugCore);

export const getProductsByBusiness: WithoutClient<typeof getProductsByBusinessCore> = async (...args) =>
  getProductsByBusinessCore(await createClient(), ...args);
export const getCachedProductsByBusiness = cachedPublic("products-by-business-v2", getProductsByBusinessCore);