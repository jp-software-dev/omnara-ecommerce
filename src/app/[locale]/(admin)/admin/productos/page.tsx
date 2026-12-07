import { PackageOpen, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState, PageHeader, TableCard } from "@/components/admin/dashboard-parts";
import { getAdminProducts } from "@/lib/supabase/admin-queries";
import { pickLocale, formatPrice } from "@/lib/format";
import { DeleteProductButton } from "./delete-product-button";

export default async function AdminProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const products = await getAdminProducts();

  const t = {
    eyebrow: locale === "en" ? "Catalog" : "Catálogo",
    title: locale === "en" ? "Products" : "Productos",
    subtitle: locale === "en" ? "Prices, stock and status of every product." : "Precios, inventario y estado de cada producto.",
    empty: locale === "en" ? "There are no products yet." : "Todavía no hay productos.",
    new: locale === "en" ? "New product" : "Nuevo producto",
    name: locale === "en" ? "Name" : "Nombre",
    price: locale === "en" ? "Price" : "Precio",
    stock: locale === "en" ? "Stock" : "Inventario",
    status: locale === "en" ? "Status" : "Estado",
    actions: locale === "en" ? "Actions" : "Acciones",
    edit: locale === "en" ? "Edit" : "Editar",
  };

  return (
    <main className="flex-1 space-y-6 p-6 md:p-10">
      <PageHeader
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        actions={
          <Button
            nativeButton={false}
            render={
              <Link href="/admin/productos/nuevo">
                <Plus className="size-4" />
                {t.new}
              </Link>
            }
          />
        }
      />

      {products.length === 0 ? (
        <EmptyState icon={<PackageOpen className="size-10" />}>{t.empty}</EmptyState>
      ) : (
        <TableCard>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.name}</TableHead>
                <TableHead>{t.price}</TableHead>
                <TableHead>{t.stock}</TableHead>
                <TableHead>{t.status}</TableHead>
                <TableHead className="text-right">{t.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const totalStock = product.product_variants.reduce(
                  (sum, v) => sum + v.stock_quantity,
                  0
                );
                return (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium whitespace-normal">{pickLocale(product.name, locale)}</TableCell>
                    <TableCell>{formatPrice(product.base_price_mxn_cents, "MXN", locale)}</TableCell>
                    <TableCell>{totalStock}</TableCell>
                    <TableCell>
                      <Badge variant={product.status === "active" ? "default" : "outline"}>
                        {product.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          nativeButton={false}
                          render={<Link href={`/admin/productos/${product.id}`}>{t.edit}</Link>}
                        />
                        <DeleteProductButton productId={product.id} locale={locale} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableCard>
      )}
    </main>
  );
}
