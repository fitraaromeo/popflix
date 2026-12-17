import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { registerAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/AuthForm";
export const instant = false;

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect("/");

  return <AuthForm mode="register" action={registerAction} />;
}