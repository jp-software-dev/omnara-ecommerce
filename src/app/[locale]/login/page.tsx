import { pageTitle } from "@/lib/page-title";
// import { ShoppingBag } from "lucide-react";
// import { LoginForm } from "@/components/auth/login-form";

// export default function LoginPage() {
//   return (
//     <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
//       <div className="flex w-full max-w-sm flex-col gap-6">
//         <a href="../" className="flex items-center gap-2 self-center font-medium">
//           <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
//             <ShoppingBag className="size-4" />
//           </div>
//           Omnara
//         </a>
//         <LoginForm />
//       </div>
//     </div>
//   );
// }

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const generateMetadata = pageTitle("Iniciar sesión", "Sign in");

export default function LoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}