import { AuthShell } from "@/components/auth/auth-shell";
import { SecondFactorForm } from "@/components/auth/second-factor-form";

export default function SecondFactorPage() {
  return (
    <AuthShell>
      <SecondFactorForm />
    </AuthShell>
  );
}
