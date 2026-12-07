"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { setStoreCouponActive } from "../actions";

export function CouponToggle({ id, isActive, locale }: { id: string; isActive: boolean; locale: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const en = locale === "en";
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        try {
          await setStoreCouponActive(id, !isActive);
          router.refresh();
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Error");
        } finally {
          setLoading(false);
        }
      }}
    >
      {isActive ? (en ? "Deactivate" : "Desactivar") : en ? "Activate" : "Activar"}
    </Button>
  );
}
