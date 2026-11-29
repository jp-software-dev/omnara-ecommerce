"use client";

import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";

export function SearchBar({ locale }: { locale: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const q = value.trim();
    if (!q) return;
    router.push(`/buscar?q=${encodeURIComponent(q)}`);
  }

  const placeholder =
    locale === "en" ? "Search products or stores" : "Buscar productos o tiendas";

  return (
    <form onSubmit={handleSubmit} role="search" className="relative w-full">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 rounded-xl bg-background pr-11 pl-10"
      />
      <Link
        href="/buscar"
        aria-label={locale === "en" ? "Filters" : "Filtros"}
        className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <SlidersHorizontal className="size-4" />
      </Link>
    </form>
  );
}