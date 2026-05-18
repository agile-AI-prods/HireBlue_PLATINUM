"use client";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

export default function FooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hide =
    pathname?.startsWith("/candidates-dashboard") ||
    pathname?.startsWith("/employers-dashboard") ||
    pathname?.startsWith("/recruiters-dashboard") ||
    pathname?.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register";

  if (hide) return null;
  return <>{children}</>;
}
