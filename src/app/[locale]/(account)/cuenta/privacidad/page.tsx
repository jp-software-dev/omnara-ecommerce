import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link, redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyDataRequests } from "@/lib/supabase/queries";
import { DeleteRequestButton } from "./delete-request-button";

export default async function PrivacyAccountPage({ params }: { params: Promise<{ locale: string }> }) {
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

  const requests = await getMyDataRequests(user.id);
  const hasPending = requests.some((request) => request.status === "pending");
  const date = (value: string) => new Date(value).toLocaleDateString(en ? "en-US" : "es-MX");

  const statusLabel: Record<string, string> = {
    pending: en ? "Pending" : "Pendiente",
    done: en ? "Completed" : "Completada",
    rejected: en ? "Rejected" : "Rechazada",
  };

  const statusStyle: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    done: "bg-brand-soft text-brand-strong",
    rejected: "bg-destructive/10 text-destructive",
  };

  return (
    <main>
      <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
        {en ? "My account" : "Mi cuenta"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        {en ? "Privacy and my data" : "Privacidad y mis datos"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {en ? "See " : "Consulta el "}
        <Link href="/privacidad" className="font-medium text-brand-strong hover:underline">
          {en ? "the privacy notice" : "aviso de privacidad"}
        </Link>
        {en ? " to learn what we keep and why." : " para saber qué guardamos y para qué."}
      </p>

      <section className="mt-8 rounded-2xl border bg-card p-6">
        <h2 className="text-xl font-semibold">{en ? "Download my data" : "Descargar mis datos"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {en
            ? "A JSON file with your account, addresses, orders, reviews, questions, favorites, returns and requests."
            : "Un archivo JSON con tu cuenta, direcciones, pedidos, reseñas, preguntas, favoritos, devoluciones y solicitudes."}
        </p>
        {/* A plain link: the browser downloads the file, no JavaScript needed. */}
        <a
          href="/api/account/export"
          download
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg border bg-card px-5 text-sm font-semibold text-brand-strong transition-colors hover:bg-muted"
        >
          <Download className="size-4" />
          {en ? "Download (JSON)" : "Descargar (JSON)"}
        </a>
      </section>

      <section className="mt-4 rounded-2xl border bg-card p-6">
        <h2 className="text-xl font-semibold">{en ? "Delete my account" : "Eliminar mi cuenta"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {en
            ? "Send a request and an administrator will review it and let you know. This is an educational project with no real sales, so the test orders you made may be kept while the project lasts, without your contact details where possible."
            : "Envía una solicitud y un administrador la revisará y te avisará. Este es un proyecto educativo sin ventas reales, así que los pedidos de prueba que hiciste pueden conservarse mientras dure el proyecto, sin tus datos de contacto cuando sea posible."}
        </p>
        <div className="mt-4">
          {hasPending ? (
            <p className="text-sm font-medium">{en ? "You already have a pending request." : "Ya tienes una solicitud pendiente."}</p>
          ) : (
            <DeleteRequestButton locale={locale} />
          )}
        </div>

        {requests.length > 0 ? (
          <ul className="mt-5 divide-y rounded-xl border bg-background text-sm">
            {requests.map((request) => (
              <li key={request.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span>
                  {date(request.created_at)}
                  {request.admin_note ? <span className="block text-xs text-muted-foreground">{request.admin_note}</span> : null}
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium",
                    statusStyle[request.status] ?? "bg-muted text-foreground"
                  )}
                >
                  {statusLabel[request.status] ?? request.status}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </main>
  );
}