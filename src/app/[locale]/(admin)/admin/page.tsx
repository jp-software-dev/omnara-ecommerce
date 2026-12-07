import { ArrowRight, Plus, TriangleAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { totalCents } from "@/lib/finance";
import { requireRole } from "@/lib/supabase/auth-helpers";
import { getAppSettings, getMyBusiness } from "@/lib/supabase/queries";
import {
  getAdminProducts,
  getLowStockVariants,
  getMySalesByDay,
  getPendingSellerApplications,
  getPriorityReturns,
  getRecentPayouts,
  getMySellerBalance,
  getOrdersForRole,
} from "@/lib/supabase/admin-queries";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { KpiCard, PageHeader, Panel, SalesChart } from "@/components/admin/dashboard-parts";

// Datos de ejemplo hasta conectar finanzas, disputas y revisión de vendedores.
const linkClass = "font-medium text-brand-strong hover:underline";

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const es = locale !== "en";
  const t = await getTranslations({ locale, namespace: "adminHome" });
  const { role } = await requireRole(["admin", "vendor"], locale);
  const isAdmin = role === "admin";

  const [products, orders, lowStock, settings, business, balance, salesByDay, applications, disputes, payouts] = await Promise.all([
    getAdminProducts(),
    getOrdersForRole(),
    getLowStockVariants(),
    getAppSettings(),
    isAdmin ? Promise.resolve(null) : getMyBusiness(),
    isAdmin ? Promise.resolve(null) : getMySellerBalance(),
    isAdmin ? Promise.resolve([]) : getMySalesByDay(7),
    isAdmin ? getPendingSellerApplications() : Promise.resolve([]),
    isAdmin ? getPriorityReturns() : Promise.resolve([]),
    isAdmin ? getRecentPayouts() : Promise.resolve([]),
  ]);

  const mxn = (cents: number) => formatPrice(cents, "MXN", locale);
  const toPrepare = orders.filter((order) => order.status === "paid");
  const attention = toPrepare.slice(0, 5);

  // Solo para el administrador: ve todos los pedidos, así que el total sí es el de la plataforma.
  const settled = orders.filter(
    (order) =>
      ["paid", "fulfilled", "completed"].includes(order.status) && order.currency !== "USD"
  );
  const gmv = settled.reduce((sum, order) => sum + order.total_cents, 0);
  const commission = Math.round((gmv * settings.commission_bps) / 10000);

  const attentionPanel = (
    <Panel
      title={t("ordersNeedingAttention")}
      action={
        <Link href="/admin/pedidos" className={cn(linkClass, "inline-flex items-center gap-1 text-sm")}>
          {t("seeAll")}
          <ArrowRight className="size-4" />
        </Link>
      }
    >
      {attention.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t("noOrdersWaitingToBe")}
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("order")}</TableHead>
              <TableHead>{t("items")}</TableHead>
              <TableHead>Total</TableHead>
              <TableHead className="text-right">{t("action")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attention.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-mono font-medium">{order.order_number}</TableCell>
                <TableCell className="text-muted-foreground">
                  {order.order_items.reduce((sum, item) => sum + item.quantity, 0)}
                </TableCell>
                <TableCell>
                  {formatPrice(order.total_cents, order.currency === "USD" ? "USD" : "MXN", locale)}
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/admin/pedidos/${order.id}`} className={linkClass}>
                    {t("prepare")}
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Panel>
  );

  /* ───────────── Administrador ───────────── */
  if (isAdmin) {
    return (
      <main className="flex-1 space-y-6 p-6 md:p-10">
        <PageHeader
          eyebrow={t("globalOverview")}
          title={t("marketplaceOperations")}
          subtitle={t("dataFromAllStores")}
          actions={
            <Link
              href="/admin/bitacora"
              className="inline-flex h-10 items-center rounded-lg border bg-card px-4 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted"
            >
              {t("auditLog")}
            </Link>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label={t("grossVolumeMxn")}
            value={mxn(gmv)}
            note={t("paidOrders", {p0: settled.length})}
          />
          <KpiCard
            label={t("mainOrders")}
            value={orders.length}
            note={t("toPrepare", {p0: toPrepare.length})}
          />
          <KpiCard
            label={t("products")}
            value={products.length}
            note={t("lowOnStock", {p0: lowStock.length})}
          />
          <KpiCard
            label={t("accruedCommissions")}
            value={mxn(commission)}
            note={t("ofGrossVolume", {p0: settings.commission_bps / 100})}
          />
        </div>

        {lowStock.length > 0 ? (
          <div className="flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-900 dark:text-amber-200">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-semibold">
                {t("productsLowOnStock", {p0: lowStock.length})}
              </p>
              <Link href="/admin/inventario" className="mt-1 inline-block text-sm font-medium underline underline-offset-4">
                {t("reviewInventory")}
              </Link>
            </div>
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <Panel
            title={t("sellersToReview")}
            action={
              <Link href="/admin/solicitudes" className={cn(linkClass, "text-sm")}>
                {t("seeFullQueue")} →
              </Link>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("storeProfile")}</TableHead>
                  <TableHead>{t("status")}</TableHead>
                  <TableHead>{t("received")}</TableHead>
                  <TableHead className="text-right">{t("action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      {t("noPendingApplications")}
                    </TableCell>
                  </TableRow>
                ) : (
                  applications.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">
                        {row.business_name} · {row.seller_type === "individual" ? t("indiv") : t("pro")}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {row.document_path ? t("documentReceived") : t("missingDocument")}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Intl.DateTimeFormat(es ? "es-MX" : "en-US", { day: "numeric", month: "short", timeZone: "America/Mexico_City" }).format(new Date(row.created_at))}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-medium text-brand-strong">{t("review")}</span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Panel>

          <Panel title={t("priorityDisputes")}>
            {disputes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("noOpenReturns")}
              </p>
            ) : (
              <ul className="space-y-4">
                {disputes.map((dispute) => (
                  <li key={dispute.id}>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-medium",
                          dispute.priority === "high"
                            ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {dispute.priority === "high" ? t("high") : dispute.priority === "low" ? t("low") : t("medium")}
                      </span>
                      <p className="text-sm font-semibold">{dispute.reason}</p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {dispute.response_due_at
                        ? t("responseDue") +
                          new Intl.DateTimeFormat(es ? "es-MX" : "en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Mexico_City" }).format(new Date(dispute.response_due_at))
                        : dispute.status === "escalated"
                          ? t("escalatedToThePlatform")
                          : t("waitingForTheSeller")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/devoluciones" className={cn(linkClass, "mt-4 inline-block text-sm")}>
              {t("openReturns")} →
            </Link>
          </Panel>
        </div>

        {attentionPanel}

        <Panel
          title={t("commissionsPayouts")}
          subtitle={t("netAmountsToTransferPer")}
          action={
            <Link href="/admin/pagos" className={cn(linkClass, "text-sm")}>
              {t("manageCycle")} →
            </Link>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("payoutSeller")}</TableHead>
                <TableHead>{t("eligibleGross")}</TableHead>
                <TableHead>{t("commission")}</TableHead>
                <TableHead>Neto</TableHead>
                <TableHead>{t("status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payouts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground">
                    {t("noPayoutsYet")}
                  </TableCell>
                </TableRow>
              ) : (
                payouts.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.reference}</TableCell>
                    <TableCell>{mxn(row.gross_mxn_cents)}</TableCell>
                    <TableCell>{mxn(row.commission_mxn_cents)}</TableCell>
                    <TableCell>{mxn(row.net_mxn_cents)}</TableCell>
                    <TableCell className="text-brand-strong">
                      {row.status === "paid" ? t("paid") : row.status === "held" ? t("held") : t("scheduled")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Panel>
      </main>
    );
  }

  /* ───────────── Vendedor (Seller Hub) ───────────── */
  const weekTotal = totalCents(salesByDay);
  const dayLabels = salesByDay.map((d) =>
    new Intl.DateTimeFormat(es ? "es-MX" : "en-US", { weekday: "short", timeZone: "UTC" }).format(
      new Date(`${d.day}T00:00:00Z`)
    )
  );
  return (
    <main className="flex-1 space-y-6 p-6 md:p-10">
      <PageHeader
        eyebrow={business?.name ?? t("myBusiness")}
        title={t("yourBusinessAtAGlance")}
        actions={
          <Link
            href="/admin/productos/nuevo"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" />
            {t("createProduct")}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label={t("grossSales")} value={mxn(weekTotal)} note={t("last7Days")} />
        <KpiCard
          label={t("orders")}
          value={orders.length}
          note={t("toPrepare", {p0: toPrepare.length})}
        />
        <KpiCard
          label={t("products")}
          value={products.length}
          note={t("lowOnStock", {p0: lowStock.length})}
        />
        <KpiCard
          label={t("availableBalance")}
          value={mxn(balance?.net_mxn_cents ?? 0)}
          note={t("readyForTheNextPayout")}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title={t("grossSales")}>
          <p className="text-3xl font-semibold tracking-tight">{mxn(weekTotal)}</p>
          <div className="mt-4">
            {salesByDay.length > 1 ? (
              <SalesChart points={salesByDay.map((d) => d.cents)} labels={dayLabels} />
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("noSalesToChartYet")}
              </p>
            )}
          </div>
        </Panel>

        <Panel title={t("firstThingsFirst")}>
          <ul className="divide-y">
            {[
              {
                href: "/admin/pedidos",
                text: t("ordersToPrepare", {p0: toPrepare.length}),
              },
              {
                href: "/admin/inventario",
                text: t("productsLowOnStock", {p0: lowStock.length}),
              },
              {
                href: "/admin/preguntas",
                text: t("buyerQuestions"),
              },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between gap-3 py-3 text-sm font-medium hover:text-brand-strong"
                >
                  {item.text}
                  <ArrowRight className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {attentionPanel}

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title={t("productsInventory")}
          action={
            <Link href="/admin/productos" className={cn(linkClass, "text-sm")}>
              {t("manage")} →
            </Link>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-background p-4">
              <p className="text-2xl font-semibold">{products.length}</p>
              <p className="text-sm text-muted-foreground">{t("products2")}</p>
            </div>
            <div className="rounded-xl bg-background p-4">
              <p className="text-2xl font-semibold">{lowStock.length}</p>
              <p className="text-sm text-muted-foreground">{t("lowOnStock2")}</p>
            </div>
          </div>
        </Panel>

        <div className="rounded-2xl bg-brand-soft p-6">
          <h2 className="text-xl font-semibold">{t("youReNotAlone")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("checkTheGuidesOnPreparation")}
          </p>
          <Link
            href="/ayuda"
            className="mt-4 inline-flex h-10 items-center rounded-lg border bg-card px-4 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted"
          >
            {t("sellerHelpCenter")}
          </Link>
        </div>
      </div>
    </main>
  );
}