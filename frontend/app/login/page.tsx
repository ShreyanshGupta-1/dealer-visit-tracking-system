"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";

export default function LoginPage() {

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);

    // ===========================
    // Login Function
    // ===========================

    const handleLogin = async () => {

        if (!email || !password) {

            alert("Please enter Email and Password.");

            return;

        }

        try {

            setLoading(true);

            const response = await api.post(

                "/auth/login",

                {
                    email,
                    password
                }

            );

            // Save JWT Token

            localStorage.setItem(
                "token",
                response.data.token
            );

            // Save Employee Details

            localStorage.setItem(
                "employee",
                JSON.stringify(response.data.employee)
            );

            if (response.data.employee.role === "ADMIN") {

                router.replace("/dashboard");

            }

            else if (response.data.employee.role === "EMPLOYEE") {

                router.replace("/employee-dashboard");

            }

            else {

                alert("Unknown role.");

            }
        }

        catch (error: any) {

            console.error(error);

            if (error.response) {

                alert(error.response.data.message);

            } else {

                alert("Server Error");

            }

        }

        finally {

            setLoading(false);

        }

    };
        return (

        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-blue-500 flex items-center justify-center p-6">

            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10">

                {/* Logo */}

                <div className="text-center mb-8">

                    <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-5xl mx-auto mb-4">

                        🏪

                    </div>

                    <h1 className="text-4xl font-bold text-blue-900">

                        Dealer Tracker

                    </h1>

                    <p className="text-gray-500 mt-2">

                        Welcome Back

                    </p>

                </div>

                {/* Email */}

                <div className="mb-5">

                    <label className="block mb-2 font-semibold text-gray-700">

                        Email

                    </label>

                    <input

                        type="email"

                        value={email}

                        onChange={(e) => setEmail(e.target.value)}

                        placeholder="Enter Email"

                        className="
                        w-full
                        border
                        border-gray-300
                        rounded-xl
                        px-4
                        py-3
                        text-gray-900
                        focus:outline-none
                        focus:ring-2
                        focus:ring-blue-700
                        "

                    />

                </div>

                {/* Password */}

                <div className="mb-8">

                    <label className="block mb-2 font-semibold text-gray-700">

                        Password

                    </label>

                    <input

                        type="password"

                        value={password}

                        onChange={(e) => setPassword(e.target.value)}

                        placeholder="Enter Password"

                        className="
                        w-full
                        border
                        border-gray-300
                        rounded-xl
                        px-4
                        py-3
                        text-gray-900
                        focus:outline-none
                        focus:ring-2
                        focus:ring-blue-700
                        "

                    />

                </div>

                {/* Login Button */}

                <button

                    onClick={handleLogin}

                    disabled={loading}

                    className="
                    w-full
                    bg-blue-800
                    hover:bg-blue-900
                    text-white
                    font-bold
                    py-4
                    rounded-xl
                    transition-all
                    disabled:bg-gray-400
                    "

                >

                    {loading ? "Logging In..." : "Login"}

                </button>

            </div>

        </div>

    );

}