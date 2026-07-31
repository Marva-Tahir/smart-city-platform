"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        // Redirect based on role
        if (user.role === "admin" || user.role === "emergency_operator") {
          router.push("/admin");
        } else if (user.role === "department_head") {
          router.push("/department");
        } else {
          router.push("/citizen");
        }
      } catch (error) {
        // If user data is invalid, go to login
        router.push("/login");
      }
    } else {
      // Not logged in, go to login
      router.push("/login");
    }
  }, [router]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-white text-xl">Redirecting...</div>
    </div>
  );
}