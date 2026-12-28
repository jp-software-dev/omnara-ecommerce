import { pageTitle } from "@/lib/page-title";

export const generateMetadata = pageTitle("Finalizar compra", "Checkout");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
