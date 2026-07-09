"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function AdminHeader() {

    const pathname = usePathname();
    const router = useRouter();

    const [employee, setEmployee] = useState<any>(null);

    useEffect(() => {

        const storedEmployee = localStorage.getItem("employee");

        if (storedEmployee) {
            setEmployee(JSON.parse(storedEmployee));
        }

    }, []);

    const menuItems = [
        { name: "Dashboard", href: "/dashboard" },
        { name: "Employees", href: "/employees" },
        { name: "Dealers", href: "/dealers" },
        { name: "Routes", href: "/routes" },
        { name: "Reports", href: "/reports" },
    ];

    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("employee");

        router.push("/login");

    };

    return (

        <header className="bg-blue-800 shadow-lg">

            <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">

                {/* Logo */}

                <div>

                    <h1 className="text-3xl font-bold text-white">
                        S N G
                    </h1>

                    <p className="text-blue-100 text-sm">
                        Dealer Management System
                    </p>

                </div>

                {/* Right Section */}

                <div className="flex items-center gap-8">

                    {/* Navigation */}

                    <nav className="flex items-center gap-6">

                        {menuItems.map((item) => (

                            <Link
                                key={item.href}
                                href={item.href}
                                className={`font-medium transition-all duration-200 ${
                                    pathname === item.href
                                        ? "text-white border-b-2 border-white pb-1"
                                        : "text-blue-100 hover:text-white"
                                }`}
                            >
                                {item.name}
                            </Link>

                        ))}

                    </nav>

                    {/* User Info */}

                    <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-white text-blue-800 flex items-center justify-center font-bold text-lg">

                            {employee?.name
                                ? employee.name.charAt(0).toUpperCase()
                                : "A"}

                        </div>

                        <div>

                            <p className="text-white font-semibold">

                                {employee?.name ?? "Administrator"}

                            </p>

                            <p className="text-blue-200 text-sm">

                                {employee?.role ?? "ADMIN"}

                            </p>

                        </div>

                    </div>

                    {/* Logout */}

                    <button
                        onClick={handleLogout}
                        className="
                        bg-red-600
                        hover:bg-red-700
                        text-white
                        px-4
                        py-2
                        rounded-lg
                        font-medium
                        transition
                        "
                    >
                        Logout
                    </button>

                </div>

            </div>

        </header>

    );

}