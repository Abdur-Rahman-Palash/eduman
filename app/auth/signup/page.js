import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import SignUpPageContent from "@/app/components/auth/SignUpPageContent";

export const metadata = {
  title: "Sign Up - EduManage",
};

export default async function SignUpPage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return <SignUpPageContent />;
}
