import { notFound } from "next/navigation";

// Cualquier ruta que no exista cae aquí, para mostrar la 404 con encabezado y en el idioma.
export default function UnknownPage() {
  notFound();
}
