// Turns what Supabase Auth reports into something a person can act on. Without this the forms
// showed raw English text such as "email rate limit exceeded" or "Email not confirmed".

export type AuthErrorLike = { message?: string; code?: string; status?: number } | null | undefined;

export type AuthErrorKind =
  | "rate_limit"
  | "not_confirmed"
  | "invalid_credentials"
  | "email_invalid"
  | "already_registered"
  | "weak_password"
  | "signup_disabled"
  | "session_missing"
  | "unknown";

export function classifyAuthError(error: AuthErrorLike): AuthErrorKind {
  if (!error) return "unknown";
  const code = (error.code ?? "").toLowerCase();
  const message = (error.message ?? "").toLowerCase();

  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || error.status === 429) return "rate_limit";
  if (message.includes("rate limit") || message.includes("too many requests")) return "rate_limit";

  if (code === "email_not_confirmed" || message.includes("email not confirmed")) return "not_confirmed";
  if (code === "invalid_credentials" || message.includes("invalid login credentials")) return "invalid_credentials";
  if (code === "email_address_invalid" || message.includes("email address") && message.includes("invalid")) return "email_invalid";
  if (code === "user_already_exists" || code === "email_exists" || message.includes("already registered")) return "already_registered";
  if (code === "weak_password" || message.includes("password should be")) return "weak_password";
  if (code === "signup_disabled") return "signup_disabled";
  if (code === "session_not_found" || message.includes("auth session missing")) return "session_missing";
  return "unknown";
}

const MESSAGES: Record<Exclude<AuthErrorKind, "unknown">, { es: string; en: string }> = {
  rate_limit: {
    es: "Se enviaron demasiados correos en poco tiempo y el servicio pidió esperar. Intenta de nuevo en una hora o escríbenos desde Contacto.",
    en: "Too many emails were sent in a short time and the service asked us to wait. Try again in an hour or write to us from Contact.",
  },
  not_confirmed: {
    es: "Aún no confirmas tu correo. Abre el mensaje que te enviamos y pulsa el enlace de confirmación.",
    en: "You have not confirmed your email yet. Open the message we sent you and follow the confirmation link.",
  },
  invalid_credentials: {
    es: "Correo o contraseña incorrectos.",
    en: "Wrong email or password.",
  },
  email_invalid: {
    es: "Ese correo no es válido. Revísalo e inténtalo de nuevo.",
    en: "That email is not valid. Check it and try again.",
  },
  already_registered: {
    es: "Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.",
    en: "An account with that email already exists. Sign in or reset your password.",
  },
  weak_password: {
    es: "La contraseña es muy débil. Usa al menos 8 caracteres y mezcla letras y números.",
    en: "That password is too weak. Use at least 8 characters and mix letters and numbers.",
  },
  signup_disabled: {
    es: "El registro está desactivado por ahora.",
    en: "Sign-up is turned off for now.",
  },
  session_missing: {
    es: "El enlace expiró o ya se usó. Solicita uno nuevo.",
    en: "The link expired or was already used. Request a new one.",
  },
};

/** A message in the visitor's language; unknown errors keep Supabase's own text as a last resort. */
export function authErrorMessage(error: AuthErrorLike, locale: string): string {
  const kind = classifyAuthError(error);
  if (kind === "unknown") {
    return error?.message || (locale === "en" ? "Something went wrong. Try again." : "Algo salió mal. Inténtalo de nuevo.");
  }
  return MESSAGES[kind][locale === "en" ? "en" : "es"];
}
