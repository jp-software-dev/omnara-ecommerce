import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { getOrdersForRole } from "@/lib/supabase/admin-queries";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import { PageHeader } from "@/components/admin/dashboard-parts";
import { OrderStatusSelect } from "./order-status-select";

const STATUS_LABELS: Record<string, { es: string; en: string }> = {
  pending: { es: "Pendiente", en: "Pending" },
  paid: { es: "Pagado", en: "Paid" },
  fulfilled: { es: "Enviado", en: "Fulfilled" },
  completed: { es: "Completado", en: "Completed" },
  cancelled: { es: "Cancelado", en: "Cancelled" },
  refunded: { es: "Reembolsado", en: "Refunded" },
};

export default async function AdminOrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const es = locale !== "en";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();
  const isAdmin = profile?.role === "admin";

  const orders = await getOrdersForRole();

  const labels = Object.fromEntries(
    Object.entries(STATUS_LABELS).map(([key, value]) => [key, value[es ? "es" : "en"]])
  );

  const t = {
    eyebrow: isAdmin ? (es ? "Operación" : "Operations") : es ? "Mi negocio" : "My business",
    title: es ? "Pedidos" : "Orders",
    subtitle: es
      ? "Revisa cada pedido y actualiza su estado."
      : "Review each order and update its status.",
    order: es ? "Pedido" : "Order",
    items: es ? "Artículos" : "Items",
    total: "Total",
    status: es ? "Estado" : "Status",
    empty: es ? "Todavía no hay pedidos." : "No orders yet.",
  };

  return (
    <main className="flex-1 p-6 md:p-10">
      <PageHeader eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />

      {orders.length === 0 ? (
        <p className="mt-6 rounded-2xl border bg-card p-6 text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.order}</TableHead>
                <TableHead>{t.items}</TableHead>
                <TableHead>{t.total}</TableHead>
                <TableHead>{t.status}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const itemCount = order.order_items.reduce((sum, item) => sum + item.quantity, 0);
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono font-medium">
                      <Link
                        href={`/admin/pedidos/${order.id}`}
                        className="text-brand-strong hover:underline"
                      >
                        {order.order_number}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{itemCount}</TableCell>
                    <TableCell>
                      {formatPrice(order.total_cents, order.currency === "USD" ? "USD" : "MXN", locale)}
                    </TableCell>
                    <TableCell>
                      <OrderStatusSelect
                        orderId={order.id}
                        initialStatus={order.status}
                        labels={labels}
                        disabled={!isAdmin}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </main>
  );
}