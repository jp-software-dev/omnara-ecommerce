"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { useCompareHydrated, useCompareStore } from "@/stores/compare-store";

/** Al abrir /comparar sin `ids`, carga la selección que ya estaba guardada en el navegador. */
export function RestoreSelection() {
  const router = useRouter();
  const hydrated = useCompareHydrated();
  const ids = useCompareStore((state) => state.ids);

  useEffect(() => {
    if (hydrated && ids.length >= 2) router.replace(`/comparar?ids=${ids.join(",")}`);
  }, [hydrated, ids, router]);

  return null;
}
