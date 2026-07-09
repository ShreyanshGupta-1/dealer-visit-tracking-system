"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminHeader from "@/components/AdminHeader";

export default function ReportsPage() {

    const [stats, setStats] = useState<any>(null);
    const [employeeReport, setEmployeeReport] = useState<any[]>([]);
    const [dealerReport, setDealerReport] = useState<any[]>([]);
    const [routeReport, setRouteReport] = useState<any[]>([]);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const fetchReports = async () => {

        try {

            const [
                statsRes,
                employeeRes,
                dealerRes,
                routeRes
            ] = await Promise.all([

                api.get("/dashboard/stats"),

                api.get("/reports/monthly"),

                api.get("/reports/dealers"),

                api.get("/reports/routes")

            ]);

            setStats(statsRes.data);
            setEmployeeReport(employeeRes.data);
            setDealerReport(dealerRes.data);
            setRouteReport(routeRes.data);

        }

        catch (error) {

            console.error(error);

        }

    };

    useEffect(() => {

        fetchReports();

    }, []);

    return (

        <ProtectedRoute>

            <div className="min-h-screen bg-gray-100">

                <AdminHeader />

                <main className="max-w-7xl mx-auto px-8 py-8">

                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Reports Dashboard
                    </h1>

                    <p className="text-gray-600 mb-8">
                        View employee, dealer and route performance.
                    </p>
                    <div className="bg-white rounded-xl shadow-md p-6 mb-8">

                        <div className="grid md:grid-cols-4 gap-4 items-end">

                            <div>

                                <label className="block text-gray-700 font-medium mb-2">
                                    From Date
                                </label>

                                <input
                                    type="date"
                                    value={fromDate}
                                    onChange={(e) => setFromDate(e.target.value)}
                                    className="w-full border border-gray-700 text-black rounded-lg px-4 py-3"
                                />

                            </div>

                            <div>

                                <label className="block text-gray-700 font-medium mb-2">
                                    To Date
                                </label>

                                <input 
                                    type="date"
                                    value={toDate}
                                    onChange={(e) => setToDate(e.target.value)}
                                    className="w-full border border-gray-700 text-black rounded-lg px-4 py-3"
                                />

                            </div>

                            <button
                                className="bg-blue-800 hover:bg-blue-900 text-white px-6 py-3 rounded-lg font-medium"
                            >
                                Generate Report
                            </button>

                            <button
                                className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-lg font-medium"
                            >
                                Reset
                            </button>

                        </div>

                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">

                        <div className="bg-white rounded-xl shadow-md p-6">

                            <p className="text-gray-500 text-sm">
                                Total Collection
                            </p>

                            <h2 className="text-4xl font-bold text-purple-700 mt-3">
                                ₹{Number(stats?.totalCollection || 0).toLocaleString("en-IN")}
                            </h2>

                        </div>

                        <div className="bg-white rounded-xl shadow-md p-6">

                            <p className="text-gray-500 text-sm">
                                Completed Visits
                            </p>

                            <h2 className="text-4xl font-bold text-green-600 mt-3">
                                {stats?.completedVisits || 0}
                            </h2>

                        </div>

                        <div className="bg-white rounded-xl shadow-md p-6">

                            <p className="text-gray-500 text-sm">
                                Pending Visits
                            </p>

                            <h2 className="text-4xl font-bold text-orange-500 mt-3">
                                {stats?.pendingVisits || 0}
                            </h2>

                        </div>

                        <div className="bg-white rounded-xl shadow-md p-6">

                            <p className="text-gray-500 text-sm">
                                Employees
                            </p>

                            <h2 className="text-4xl font-bold text-blue-700 mt-3">
                                {stats?.totalEmployees || 0}
                            </h2>

                        </div>

                    </div>
                    {/* Employee Performance */}

                    <div className="bg-white rounded-xl shadow-md p-6 mb-8">

                        <h2 className="text-2xl font-bold text-gray-900 mb-6">
                            Employee Performance
                        </h2>

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead>

                                    <tr className="border-b">

                                        <th className="text-left py-3 font-semibold text-gray-700">
                                            Employee
                                        </th>

                                        <th className="text-center py-3 font-semibold text-gray-700">
                                            Assigned
                                        </th>

                                        <th className="text-center py-3 font-semibold text-gray-700">
                                            Visited
                                        </th>

                                        <th className="text-center py-3 font-semibold text-gray-700">
                                            Missed
                                        </th>

                                        <th className="text-right py-3 font-semibold text-gray-700">
                                            Collection
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {employeeReport.map((employee: any) => (

                                        <tr
                                            key={employee.id}
                                            className="border-b hover:bg-gray-50"
                                        >

                                            <td className="py-4 font-semibold text-blue-700">
                                                {employee.employee_name}
                                            </td>

                                            <td className="text-center font-bold text-blue-700">
                                                {employee.assigned_dealers}
                                            </td>

                                            <td className="text-center font-bold text-green-600">
                                                {employee.visited_dealers}
                                            </td>

                                            <td className="text-center font-bold text-red-600">
                                                {employee.missed_dealers}
                                            </td>

                                            <td className="text-right font-bold text-purple-700">
                                                ₹{Number(employee.total_collection).toLocaleString("en-IN")}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </div>
                    {/* Dealer Performance */}

                    <div className="bg-white rounded-xl shadow-md p-6 mb-8">

                        <h2 className="text-2xl font-bold text-gray-900 mb-6">
                            Dealer Performance
                        </h2>

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead>

                                    <tr className="border-b">

                                        <th className="text-left py-3 font-semibold text-gray-700">
                                            Dealer
                                        </th>

                                        <th className="text-center py-3 font-semibold text-gray-700">
                                            Total Visits
                                        </th>

                                        <th className="text-right py-3 font-semibold text-gray-700">
                                            Collection
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {dealerReport.map((dealer: any) => (

                                        <tr
                                            key={dealer.id}
                                            className="border-b hover:bg-gray-50"
                                        >

                                            <td className="py-4 font-semibold text-blue-700">
                                                {dealer.dealer_name}
                                            </td>

                                            <td className="text-center font-bold text-green-600">
                                                {dealer.total_visits}
                                            </td>

                                            <td className="text-right font-bold text-purple-700">
                                                ₹{Number(dealer.total_collection).toLocaleString("en-IN")}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </div>
                    {/* Route Performance */}

                    <div className="bg-white rounded-xl shadow-md p-6 mb-8">

                        <h2 className="text-2xl font-bold text-gray-900 mb-6">
                            Route Performance
                        </h2>

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead>

                                    <tr className="border-b">

                                        <th className="text-left py-3 font-semibold text-gray-700">
                                            Route
                                        </th>

                                        <th className="text-center py-3 font-semibold text-gray-700">
                                            City
                                        </th>

                                        <th className="text-center py-3 font-semibold text-gray-700">
                                            Dealers
                                        </th>

                                        <th className="text-center py-3 font-semibold text-gray-700">
                                            Visits
                                        </th>

                                        <th className="text-right py-3 font-semibold text-gray-700">
                                            Collection
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {routeReport.map((route: any) => (

                                        <tr
                                            key={route.id}
                                            className="border-b hover:bg-gray-50"
                                        >

                                            <td className="py-4 font-semibold text-blue-700">
                                                {route.route_name}
                                            </td>

                                            <td className="text-center text-gray-700">
                                                {route.city}
                                            </td>

                                            <td className="text-center font-bold text-indigo-600">
                                                {route.total_dealers}
                                            </td>

                                            <td className="text-center font-bold text-green-600">
                                                {route.total_visits}
                                            </td>

                                            <td className="text-right font-bold text-purple-700">
                                                ₹{Number(route.total_collection).toLocaleString("en-IN")}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </main>

            </div>

        </ProtectedRoute>

    );

}