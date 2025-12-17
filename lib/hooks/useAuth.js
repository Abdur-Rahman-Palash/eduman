import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Hook to require authentication
 * Redirects to signin if not authenticated
 */
export const useRequireAuth = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  return { session, status, isAuthenticated: status === "authenticated" };
};

/**
 * Hook to check user role
 */
export const useRequireRole = (allowedRoles) => {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (status === "authenticated" && !allowedRoles.includes(session?.user?.role)) {
      router.push("/dashboard");
    }
  }, [status, session, router, allowedRoles]);

  return {
    session,
    status,
    hasAccess: allowedRoles.includes(session?.user?.role),
  };
};

/**
 * Hook to check if user has specific role
 */
export const useCheckRole = (role) => {
  const { data: session } = useSession();
  return session?.user?.role === role;
};

/**
 * Hook to check if user has any of specified roles
 */
export const useCheckRoles = (roles) => {
  const { data: session } = useSession();
  return roles.includes(session?.user?.role);
};

/**
 * Hook to check if user is admin
 */
export const useIsAdmin = () => {
  return useCheckRoles(["SUPER_ADMIN", "ADMIN"]);
};

/**
 * Hook to check if user is instructor
 */
export const useIsInstructor = () => {
  return useCheckRoles(["SUPER_ADMIN", "ADMIN", "INSTRUCTOR"]);
};

/**
 * Hook to check if user is student
 */
export const useIsStudent = () => {
  const { data: session } = useSession();
  return session?.user?.role === "STUDENT";
};
