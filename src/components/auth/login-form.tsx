// "use client";

// import { useState } from "react";
// import { useLocale } from "next-intl";
// import { toast } from "sonner";
// import { cn } from "@/lib/utils";
// import { createClient } from "@/lib/supabase/client";
// import { useRouter } from "@/i18n/navigation";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import {
//   Field,
//   FieldDescription,
//   FieldGroup,
//   FieldLabel,
// } from "@/components/ui/field";
// import { Input } from "@/components/ui/input";

// export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
//   const router = useRouter();
//   const en = useLocale() === "en";
//   const t = {
//     wrongCredentials: en ? "Incorrect email or password." : "Correo o contraseña incorrectos.",
//     signedIn: en ? "Signed in." : "Sesión iniciada.",
//     emailSubtitle: en ? "Sign in with your email" : "Inicia sesión con tu correo electrónico",
//     welcome: en ? "Welcome back" : "Bienvenido de nuevo",
//     email: en ? "Email" : "Correo electrónico",
//     emailPlaceholder: en ? "you@email.com" : "tu@correo.com",
//     password: en ? "Password" : "Contraseña",
//     forgot: en ? "Forgot your password?" : "¿Olvidaste tu contraseña?",
//     signingIn: en ? "Signing in…" : "Iniciando sesión…",
//     signIn: en ? "Sign in" : "Iniciar sesión",
//     noAccount: en ? "Don't have an account?" : "¿No tienes cuenta?",
//     signUp: en ? "Sign up" : "Regístrate",
//     agreePrefix: en ? "By continuing, you agree to our" : "Al continuar, aceptas nuestros",
//     terms: en ? "Terms of service" : "Términos de servicio",
//     and: en ? "and" : "y",
//     privacy: en ? "Privacy notice" : "Aviso de privacidad",
//   };
//   const [loading, setLoading] = useState(false);

//   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     const form = new FormData(event.currentTarget);
//     const email = String(form.get("email"));
//     const password = String(form.get("password"));

//     setLoading(true);
//     const supabase = createClient();
//     const { error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });
//     setLoading(false);

//     if (error) {
//       toast.error(
//         error.message === "Invalid login credentials"
//           ? t.wrongCredentials
//           : error.message
//       );
//       return;
//     }

//     toast.success(t.signedIn);
//     router.push("/");
//     router.refresh();
//   }

//   return (
//     <div className={cn("flex flex-col gap-6", className)} {...props}>
//       <Card>
//         <CardHeader className="text-center">
//           <CardTitle className="text-xl">{t.welcome}</CardTitle>
//           <CardDescription>{t.emailSubtitle}</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={handleSubmit}>
//             <FieldGroup>
//               <Field>
//                 <FieldLabel htmlFor="email">{t.email}</FieldLabel>
//                 <Input id="email" name="email" type="email" placeholder={t.emailPlaceholder} required />
//               </Field>
//               <Field>
//                 <div className="flex items-center">
//                   <FieldLabel htmlFor="password">{t.password}</FieldLabel>
//                   <a
//                     href="../recuperar"
//                     className="ml-auto text-sm underline-offset-4 hover:underline"
//                   >
//                     {t.forgot}
//                   </a>
//                 </div>
//                 <Input id="password" name="password" type="password" required />
//               </Field>
//               <Field>
//                 <Button type="submit" disabled={loading}>
//                   {loading ? t.signingIn : t.signIn}
//                 </Button>
//                 <FieldDescription className="text-center">
//                   {t.noAccount} <a href="../signup">{t.signUp}</a>
//                 </FieldDescription>
//               </Field>
//             </FieldGroup>
//           </form>
//         </CardContent>
//       </Card>
//       <FieldDescription className="px-6 text-center">
//         {t.agreePrefix} <a href="../terminos">{t.terms}</a> {t.and}{" "}
//         <a href="../privacidad">{t.privacy}</a>.
//       </FieldDescription>
//     </div>
//   );
// }


"use client";

import { useTurnstile } from "@/components/auth/turnstile";

import { useState } from "react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage, classifyAuthError } from "@/lib/auth-errors";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const router = useRouter();
  const en = useLocale() === "en";
  const t = {
    wrongCredentials: en ? "Incorrect email or password." : "Correo o contraseña incorrectos.",
    signedIn: en ? "Signed in." : "Sesión iniciada.",
    eyebrow: en ? "Your account" : "Tu cuenta",
    emailSubtitle: en ? "Sign in with your email" : "Inicia sesión con tu correo electrónico",
    welcome: en ? "Welcome back" : "Bienvenido de nuevo",
    email: en ? "Email" : "Correo electrónico",
    emailPlaceholder: en ? "you@email.com" : "tu@correo.com",
    password: en ? "Password" : "Contraseña",
    forgot: en ? "Forgot your password?" : "¿Olvidaste tu contraseña?",
    signingIn: en ? "Signing in…" : "Iniciando sesión…",
    signIn: en ? "Sign in" : "Iniciar sesión",
    noAccount: en ? "Don't have an account?" : "¿No tienes cuenta?",
    signUp: en ? "Sign up" : "Regístrate",
    agreePrefix: en ? "By continuing, you agree to our" : "Al continuar, aceptas nuestros",
    terms: en ? "Terms of service" : "Términos de servicio",
    and: en ? "and" : "y",
    privacy: en ? "Privacy notice" : "Aviso de privacidad",
  };
  const [loading, setLoading] = useState(false);
  const captcha = useTurnstile();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: { captchaToken: captcha.token },
    });
    captcha.reset();
    setLoading(false);

    if (error) {
      const message = authErrorMessage(error, en ? "en" : "es");
      if (classifyAuthError(error) === "not_confirmed") {
        // let the person ask for the confirmation email again
        toast.error(message, {
          action: {
            label: en ? "Resend email" : "Reenviar correo",
            onClick: async () => {
              const { error: resendError } = await supabase.auth.resend({
                type: "signup",
                email,
                options: { captchaToken: captcha.token },
              });
              captcha.reset();
              if (resendError) toast.error(authErrorMessage(resendError, en ? "en" : "es"));
              else toast.success(en ? "We sent you a new confirmation email." : "Te enviamos otro correo de confirmación.");
            },
          },
        });
      } else {
        toast.error(message);
      }
      return;
    }

    toast.success(t.signedIn);
    router.push("/");
    router.refresh();
  }

  return (
    <div className={cn("flex flex-col gap-8", className)} {...props}>
      <div>
        <p className="text-xs font-semibold tracking-wide text-brand-strong uppercase">
          {t.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.welcome}</h1>
        <p className="mt-2 text-muted-foreground">{t.emailSubtitle}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">{t.email}</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={t.emailPlaceholder}
              required
              className="h-11 rounded-xl"
            />
          </Field>
          <Field>
            <div className="flex items-center">
              <FieldLabel htmlFor="password">{t.password}</FieldLabel>
              <Link
                href="/recuperar"
                className="ml-auto text-sm font-medium text-brand-strong hover:underline"
              >
                {t.forgot}
              </Link>
            </div>
            <Input id="password" name="password" type="password" required className="h-11 rounded-xl" />
          </Field>
          {captcha.widget}
          <Field>
            <Button type="submit" size="lg" className="h-12 w-full" disabled={loading || captcha.pending}>
              {loading ? t.signingIn : t.signIn}
            </Button>
          </Field>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {t.noAccount}{" "}
        <Link href="/signup" className="font-medium text-brand-strong hover:underline">
          {t.signUp}
        </Link>
      </p>

      <p className="text-center text-xs text-muted-foreground">
        {t.agreePrefix}{" "}
        <Link href="/terminos" className="underline underline-offset-4">
          {t.terms}
        </Link>{" "}
        {t.and}{" "}
        <Link href="/privacidad" className="underline underline-offset-4">
          {t.privacy}
        </Link>
        .
      </p>
    </div>
  );
}