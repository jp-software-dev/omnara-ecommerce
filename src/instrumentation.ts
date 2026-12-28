import { registerOTel } from "@vercel/otel";

// Trazas de OpenTelemetry: cada petición queda con sus tramos (render, consultas fetch),
// así se ve qué parte es la lenta.
export function register() {
  registerOTel({ serviceName: "omnara" });
}
