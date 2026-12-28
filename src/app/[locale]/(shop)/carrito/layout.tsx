import { pageTitle } from "@/lib/page-title";

export const generateMetadata = pageTitle("Tu carrito", "Your cart");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
