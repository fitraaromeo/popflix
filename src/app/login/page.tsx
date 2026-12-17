import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { loginAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/AuthForm";
export const instant = false;

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/");

  return <AuthForm mode="login" action={loginAction} />;
}