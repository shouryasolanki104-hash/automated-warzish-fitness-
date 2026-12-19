import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AuthView } from "@/components/AuthView";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/dashboard");
  }
  return <AuthView />;
}
