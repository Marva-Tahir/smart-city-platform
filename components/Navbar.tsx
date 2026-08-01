"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faDashboard, 
  faUser, 
  faSignOutAlt, 
  faRightToBracket,
  faUserPlus,
  faChartBar,
  faBuilding,
} from '@fortawesome/free-solid-svg-icons';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    router.push("/login");
  };

  const getDashboardLink = () => {
    if (!user) return "/login";
    if (user.role === "admin" || user.role === "emergency_operator") return "/admin";
    if (user.role === "department_head") return "/department";
    return "/citizen";
  };

  const getDashboardIcon = () => {
    if (user?.role === "admin" || user?.role === "emergency_operator") {
      return faChartBar;
    } else if (user?.role === "department_head") {
      return faBuilding;
    }
    return faDashboard;
  };

  return (
    <nav className="bg-black/95 backdrop-blur-md shadow-lg border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/logo.png"
              alt="Lahore Smart City"
              width={120}
              height={40}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-2 sm:gap-4">
            {user ? (
              <>
                {/* Dashboard Link */}
                <Link
                  href={getDashboardLink()}
                  className="flex items-center gap-2 text-gray-300 hover:text-white text-sm font-medium transition px-3 py-2 rounded-lg hover:bg-gray-800"
                >
                  <FontAwesomeIcon icon={getDashboardIcon()} className="w-4 h-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>

                <span className="text-gray-700 hidden sm:block">|</span>

                {/* Profile Link */}
                <Link
                  href="/citizen/profile"
                  className="flex items-center gap-2 text-gray-300 hover:text-white text-sm font-medium transition px-3 py-2 rounded-lg hover:bg-gray-800"
                >
                  <FontAwesomeIcon icon={faUser} className="w-4 h-4" />
                  <span className="hidden sm:inline">{user.name}</span>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition shadow-sm hover:shadow"
                >
                  <FontAwesomeIcon icon={faSignOutAlt} className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                {/* Login Link */}
                <Link
                  href="/login"
                  className="flex items-center gap-2 text-gray-300 hover:text-white text-sm font-medium transition px-3 py-2 rounded-lg hover:bg-gray-800"
                >
                  <FontAwesomeIcon icon={faRightToBracket} className="w-4 h-4" />
                  <span>Login</span>
                </Link>

                {/* Register Button */}
                <Link
                  href="/register"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white transition shadow-sm hover:shadow"
                >
                  <FontAwesomeIcon icon={faUserPlus} className="w-4 h-4" />
                  <span className="hidden sm:inline">Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}