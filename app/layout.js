import "./globals.css";
import { Providers } from "./providers";

export const metadata = {
  title: "EduManage - Global SaaS Learning Management System",
  description: "A production-ready LMS for instructors and students",
  keywords: "LMS, education, learning, courses, online",
  authors: [{ name: "EduManage Team" }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
