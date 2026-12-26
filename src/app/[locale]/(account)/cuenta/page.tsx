import { ArrowRight, KeyRound, MapPin, Package, ShieldCheck, Undo2 } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getWishlistProducts } from "@/lib/supabase/queries";
import { ProductCard } from "@/components/shop/product-card";

export default async function AccountPage({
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

  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  const wishlist = await getWishlistProducts(user.id);

  const fullName = profile?.full_name ?? null;
  const firstName = fullName?.split(" ")[0] ?? user.email?.split("@")[0] ?? "";
  const initials = (fullName ?? user.email ?? "?")
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const shortcuts = [
    {
      href: "/cuenta/pedidos",
      icon: Package,
      title: es ? "Mis pedidos" : "My orders",
      text: es
        ? "Consulta el estado y el seguimiento de tus compras."
        : "Check the status and tracking of your purchases.",
    },
    {
      href: "/cuenta/devoluciones",
      icon: Undo2,
      title: es ? "Mis devoluciones" : "My returns",
      text: es
        ? "Solicita una devolución o revisa las que ya abriste."
        : "Request a return or review the ones you've opened.",
    },
    {
      href: "/cuenta/direcciones",
      icon: MapPin,
      title: es ? "Mis direcciones" : "My addresses",
      text: es
        ? "Guarda tus direcciones para pagar más rápido."
        : "Save your addresses to check out faster.",
    },
    {
      href: "/cuenta/privacidad",
      icon: ShieldCheck,
      title: es ? "Privacidad y mis datos" : "Privacy & my data",
      text: es
        ? "Descarga tus datos o solicita borrar tu cuenta."
        : "Download your data or request account deletion.",
    },
    {
      href: "/cuenta/seguridad",
      icon: KeyRound,
      title: es ? "Seguridad" : "Security",
      text: es
        ? "Activa la verificación en dos pasos."
        : "Turn on two-step verification.",
    },
  ] as const;

  return (
    <main className="space-y-10">
      <header className="flex items-center gap-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft font-heading text-xl font-semibold text-brand-strong">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
            {es ? "Mi cuenta" : "My account"}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {es ? "Hola" : "Hi"}, {firstName}
          </h1>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {shortcuts.map(({ href, icon: Icon, title, text }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col gap-3 rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
          >
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
              <Icon className="size-5" />
            </div>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
            </div>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-brand-strong">
              {es ? "Abrir" : "Open"}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </section>

      <section id="favoritos" className="scroll-mt-32">
        <h2 className="mb-4 text-2xl font-semibold tracking-tight">
          {es ? "Favoritos" : "Wishlist"}
          <span className="ml-2 text-base font-normal text-muted-foreground">
            ({wishlist.length})
          </span>
        </h2>

        {wishlist.length === 0 ? (
          <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
            {es
              ? "Toca el corazón en cualquier producto para guardarlo aquí."
              : "Tap the heart on any product to save it here."}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {wishlist.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}