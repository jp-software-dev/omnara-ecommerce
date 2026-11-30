import { Link, redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyAddresses } from "@/lib/supabase/queries";
import { AddressManager } from "./address-manager";

const ADDRESS_LIMIT = 10;

export default async function AddressesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === "en";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const addresses = await getMyAddresses(user.id);

  return (
    <main>
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
        {en ? "My account" : "Mi cuenta"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        {en ? "My addresses" : "Mis direcciones"}
      </h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        {en
          ? "Save the places you ship to and pick one at checkout instead of typing it again."
          : "Guarda los lugares a los que envías y elige uno al pagar en lugar de escribirlo otra vez."}{" "}
        <Link href="/checkout" className="font-medium text-brand-strong hover:underline">
          {en ? "Go to checkout" : "Ir a pagar"}
        </Link>
      </p>
      <AddressManager addresses={addresses} locale={locale} limit={ADDRESS_LIMIT} />
    </main>
  );
}