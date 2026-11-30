import { SiteChrome } from "@/components/shop/site-chrome";
import { AccountNav } from "@/components/shop/account-nav";

export default async function AccountLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <SiteChrome locale={locale}>
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 pt-6 pb-16 lg:flex-row">
        <AccountNav locale={locale} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </SiteChrome>
  );
}