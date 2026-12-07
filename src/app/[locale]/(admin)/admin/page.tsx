import { ArrowRight, Plus, TriangleAlert } from "lucide-react";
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
  const L = (esText: string, enText: string) => (es ? esText : enText);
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
      title={L("Pedidos que necesitan atención", "Orders needing attention")}
      action={
        <Link href="/admin/pedidos" className={cn(linkClass, "inline-flex items-center gap-1 text-sm")}>
          {L("Ver todos", "See all")}
          <ArrowRight className="size-4" />
        </Link>
      }
    >
      {attention.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {L("No hay pedidos pendientes de preparar.", "No orders waiting to be prepared.")}
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{L("Pedido", "Order")}</TableHead>
              <TableHead>{L("Artículos", "Items")}</TableHead>
              <TableHead>Total</TableHead>
              <TableHead className="text-right">{L("Acción", "Action")}</TableHead>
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
                    {L("Preparar", "Prepare")}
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
          eyebrow={L("Visión global", "Global overview")}
          title={L("Operación del marketplace", "Marketplace operations")}
          subtitle={L("Datos de todas las tiendas.", "Data from all stores.")}
          actions={
            <Link
              href="/admin/bitacora"
              className="inline-flex h-10 items-center rounded-lg border bg-card px-4 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted"
            >
              {L("Registro de auditoría", "Audit log")}
            </Link>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label={L("Volumen bruto (MXN)", "Gross volume (MXN)")}
            value={mxn(gmv)}
            note={L(`${settled.length} pedidos pagados`, `${settled.length} paid orders`)}
          />
          <KpiCard
            label={L("Pedidos principales", "Main orders")}
            value={orders.length}
            note={L(`${toPrepare.length} por preparar`, `${toPrepare.length} to prepare`)}
          />
          <KpiCard
            label={L("Productos", "Products")}
            value={products.length}
            note={L(`${lowStock.length} con stock bajo`, `${lowStock.length} low on stock`)}
          />
          <KpiCard
            label={L("Comisiones devengadas", "Accrued commissions")}
            value={mxn(commission)}
            note={L(
              `${settings.commission_bps / 100} % del volumen bruto`,
              `${settings.commission_bps / 100} % of gross volume`
            )}
          />
        </div>

        {lowStock.length > 0 ? (
          <div className="flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-900 dark:text-amber-200">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-semibold">
                {L(
                  `${lowStock.length} productos con stock bajo`,
                  `${lowStock.length} products low on stock`
                )}
              </p>
              <Link href="/admin/inventario" className="mt-1 inline-block text-sm font-medium underline underline-offset-4">
                {L("Revisar inventario", "Review inventory")}
              </Link>
            </div>
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <Panel
            title={L("Vendedores por revisar", "Sellers to review")}
            action={
              <Link href="/admin/solicitudes" className={cn(linkClass, "text-sm")}>
                {L("Ver cola completa", "See full queue")} →
              </Link>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{L("Tienda / perfil", "Store / profile")}</TableHead>
                  <TableHead>{L("Estado", "Status")}</TableHead>
                  <TableHead>{L("Entrada", "Received")}</TableHead>
                  <TableHead className="text-right">{L("Acción", "Action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      {L("No hay solicitudes pendientes.", "No pending applications.")}
                    </TableCell>
                  </TableRow>
                ) : (
                  applications.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">
                        {row.business_name} · {row.seller_type === "individual" ? L("Part.", "Indiv.") : L("Pro.", "Pro.")}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {row.document_path ? L("Documento recibido", "Document received") : L("Falta documento", "Missing document")}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Intl.DateTimeFormat(es ? "es-MX" : "en-US", { day: "numeric", month: "short", timeZone: "America/Mexico_City" }).format(new Date(row.created_at))}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-medium text-brand-strong">{L("Revisar", "Review")}</span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Panel>

          <Panel title={L("Disputas prioritarias", "Priority disputes")}>
            {disputes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {L("No hay devoluciones abiertas.", "No open returns.")}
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
                        {dispute.priority === "high" ? L("Alta", "High") : dispute.priority === "low" ? L("Baja", "Low") : L("Media", "Medium")}
                      </span>
                      <p className="text-sm font-semibold">{dispute.reason}</p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {dispute.response_due_at
                        ? L("Respuesta vence ", "Response due ") +
                          new Intl.DateTimeFormat(es ? "es-MX" : "en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Mexico_City" }).format(new Date(dispute.response_due_at))
                        : dispute.status === "escalated"
                          ? L("Escalada a la plataforma", "Escalated to the platform")
                          : L("Esperando al vendedor", "Waiting for the seller")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/devoluciones" className={cn(linkClass, "mt-4 inline-block text-sm")}>
              {L("Abrir devoluciones", "Open returns")} →
            </Link>
          </Panel>
        </div>

        {attentionPanel}

        <Panel
          title={L("Comisiones y liquidaciones", "Commissions & payouts")}
          subtitle={L("Importes netos a transferir por vendedor", "Net amounts to transfer per seller")}
          action={
            <Link href="/admin/pagos" className={cn(linkClass, "text-sm")}>
              {L("Gestionar ciclo", "Manage cycle")} →
            </Link>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{L("Liquidación / vendedor", "Payout / seller")}</TableHead>
                <TableHead>{L("Bruto elegible", "Eligible gross")}</TableHead>
                <TableHead>{L("Comisión", "Commission")}</TableHead>
                <TableHead>Neto</TableHead>
                <TableHead>{L("Estado", "Status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payouts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground">
                    {L("Todavía no hay liquidaciones.", "No payouts yet.")}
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
                      {row.status === "paid" ? L("Pagada", "Paid") : row.status === "held" ? L("Retenida", "Held") : L("Programada", "Scheduled")}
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
        eyebrow={business?.name ?? L("Mi negocio", "My business")}
        title={L("Tu negocio, de un vistazo", "Your business at a glance")}
        actions={
          <Link
            href="/admin/productos/nuevo"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" />
            {L("Crear producto", "Create product")}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label={L("Ventas brutas", "Gross sales")} value={mxn(weekTotal)} note={L("Últimos 7 días", "Last 7 days")} />
        <KpiCard
          label={L("Pedidos", "Orders")}
          value={orders.length}
          note={L(`${toPrepare.length} por preparar`, `${toPrepare.length} to prepare`)}
        />
        <KpiCard
          label={L("Productos", "Products")}
          value={products.length}
          note={L(`${lowStock.length} con stock bajo`, `${lowStock.length} low on stock`)}
        />
        <KpiCard
          label={L("Saldo disponible", "Available balance")}
          value={mxn(balance?.net_mxn_cents ?? 0)}
          note={L("Listo para la próxima liquidación", "Ready for the next payout")}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title={L("Ventas brutas", "Gross sales")}>
          <p className="text-3xl font-semibold tracking-tight">{mxn(weekTotal)}</p>
          <div className="mt-4">
            {salesByDay.length > 1 ? (
              <SalesChart points={salesByDay.map((d) => d.cents)} labels={dayLabels} />
            ) : (
              <p className="text-sm text-muted-foreground">
                {L("Aún no hay ventas que graficar.", "No sales to chart yet.")}
              </p>
            )}
          </div>
        </Panel>

        <Panel title={L("Primero, lo importante", "First things first")}>
          <ul className="divide-y">
            {[
              {
                href: "/admin/pedidos",
                text: L(`${toPrepare.length} pedidos por preparar`, `${toPrepare.length} orders to prepare`),
              },
              {
                href: "/admin/inventario",
                text: L(`${lowStock.length} productos con stock bajo`, `${lowStock.length} products low on stock`),
              },
              {
                href: "/admin/preguntas",
                text: L("Preguntas de compradores", "Buyer questions"),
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
          title={L("Productos e inventario", "Products & inventory")}
          action={
            <Link href="/admin/productos" className={cn(linkClass, "text-sm")}>
              {L("Gestionar", "Manage")} →
            </Link>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-background p-4">
              <p className="text-2xl font-semibold">{products.length}</p>
              <p className="text-sm text-muted-foreground">{L("productos", "products")}</p>
            </div>
            <div className="rounded-xl bg-background p-4">
              <p className="text-2xl font-semibold">{lowStock.length}</p>
              <p className="text-sm text-muted-foreground">{L("con stock bajo", "low on stock")}</p>
            </div>
          </div>
        </Panel>

        <div className="rounded-2xl bg-brand-soft p-6">
          <h2 className="text-xl font-semibold">{L("No estás solo en la gestión.", "You're not alone.")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {L(
              "Consulta las guías de preparación, comisiones y liquidaciones, o abre una consulta con soporte.",
              "Check the guides on preparation, commissions and payouts, or open a support request."
            )}
          </p>
          <Link
            href="/ayuda"
            className="mt-4 inline-flex h-10 items-center rounded-lg border bg-card px-4 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted"
          >
            {L("Centro de ayuda del vendedor", "Seller help center")}
          </Link>
        </div>
      </div>
    </main>
  );
}