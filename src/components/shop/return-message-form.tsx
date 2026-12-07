"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { postReturnMessage } from "@/app/[locale]/(account)/cuenta/devoluciones/actions";

const ALLOWED: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 3 * 1024 * 1024;

export function ReturnMessageForm({ returnId, locale }: { returnId: string; locale: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const en = locale === "en";

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    startTransition(async () => {
      try {
        let attachmentPath: string | undefined;
        if (file) {
          const ext = ALLOWED[file.type];
          if (!ext) throw new Error(en ? "Only JPG, PNG or WebP photos." : "Solo fotos JPG, PNG o WebP.");
          if (file.size > MAX_BYTES) throw new Error(en ? "The photo is larger than 3 MB." : "La foto pesa más de 3 MB.");
          attachmentPath = `${returnId}/${crypto.randomUUID()}.${ext}`;
          const { createClient } = await import("@/lib/supabase/client");
          const { error } = await createClient()
            .storage.from("return-attachments")
            .upload(attachmentPath, file, { contentType: file.type });
          if (error) throw new Error(en ? "Could not upload the photo." : "No se pudo subir la foto.");
        }
        await postReturnMessage(returnId, body, locale, attachmentPath);
        setFile(null);
        setBody("");
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Error");
      }
    });
  }

  return (
    <form onSubmit={submit} className="mt-3 grid gap-3 rounded-2xl border bg-card p-4">
      <Textarea
        className="rounded-xl"
        value={body}
        maxLength={1000}
        placeholder={en ? "Write a message" : "Escribe un mensaje"}
        aria-label={en ? "Message" : "Mensaje"}
        onChange={(event) => setBody(event.target.value)}
      />
      <Field>
        <label className="grid gap-2">
          <span className="text-xs text-muted-foreground">
            {en ? "Attach a photo (optional, JPG/PNG/WebP, up to 3 MB)" : "Adjuntar una foto (opcional, JPG/PNG/WebP, hasta 3 MB)"}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={pending}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="text-sm text-muted-foreground file:mr-3 file:h-9 file:rounded-lg file:border-0 file:bg-brand-soft file:px-3 file:text-sm file:font-semibold file:text-brand-strong"
          />
        </label>
      </Field>
      <Button type="submit" className="justify-self-start" disabled={pending || !body.trim()}>
        {en ? "Send" : "Enviar"}
      </Button>
    </form>
  );
}
