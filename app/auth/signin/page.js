import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import SignInPageContent from "@/app/components/auth/SignInPageContent";

export const metadata = {
  title: "Sign In - EduManage",
};

export default async function SignInPage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return <SignInPageContent />;
}
