import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";

export function NotFoundView() {
  const en = useLocale() === "en";
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">404</p>
      <h1 className="mt-3 text-3xl tracking-tight">{en ? "We can't find this page" : "No encontramos esta página"}</h1>
      <p className="mt-3 text-muted-foreground">
        {en ? "The link may be wrong or the product is no longer available." : "El enlace puede estar mal escrito o el producto ya no está disponible."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
          {en ? "Go to home" : "Ir al inicio"}
        </Link>
        <Link href="/buscar" className="border px-5 py-3 text-sm font-semibold">
          {en ? "See products" : "Ver productos"}
        </Link>
      </div>
    </main>
  );
}
