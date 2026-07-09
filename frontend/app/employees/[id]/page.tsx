"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/axios";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function EmployeeDetails() {

    const { id } = useParams();

    const [employee, setEmployee] = useState<any>(null);

    const fetchEmployee = async () => {

        try {

            const response = await api.get(
                `/dashboard/employees/${id}`
            );

            setEmployee(response.data);

        }

        catch (error) {

            console.error(error);

        }

    };

    useEffect(() => {

        fetchEmployee();

    }, []);

    if (!employee) {

        return (

            <ProtectedRoute>

                <div className="min-h-screen flex justify-center items-center">

                    <h1 className="text-3xl font-bold">

                        Loading Employee...

                    </h1>

                </div>

            </ProtectedRoute>

        );

    }

    return (

        <ProtectedRoute>

            <div className="min-h-screen bg-gray-100 p-8">

                <div className="mb-8">

                    <button
                        onClick={() => history.back()}
                        className="text-blue-700 hover:underline mb-6"
                    >
                        ← Back to Dashboard
                    </button>

                    <div className="bg-white rounded-xl shadow-lg p-8">

                        <h1 className="text-4xl font-bold text-blue-800">

                            👤 {employee.name}

                        </h1>

                        <p className="text-gray-600 mt-2">

                            {employee.designation}

                        </p>

                        <p className="text-gray-500">

                            {employee.email}

                        </p>

                    </div>

                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

                    <div className="bg-white rounded-xl shadow-md p-6">

                        <p className="text-gray-500">
                            Assigned Dealers
                        </p>

                        <h2 className="text-4xl font-bold text-blue-700 mt-3">

                            {employee.assigned_dealers}

                        </h2>

                    </div>

                    <div className="bg-white rounded-xl shadow-md p-6">

                        <p className="text-gray-500">
                            Completed Visits
                        </p>

                        <h2 className="text-4xl font-bold text-green-600 mt-3">

                            {employee.completed_visits}

                        </h2>

                    </div>

                    <div className="bg-white rounded-xl shadow-md p-6">

                        <p className="text-gray-500">
                            Pending Visits
                        </p>

                        <h2 className="text-4xl font-bold text-orange-500 mt-3">

                            {employee.pending_visits}

                        </h2>

                    </div>

                    <div className="bg-white rounded-xl shadow-md p-6">

                        <p className="text-gray-500">
                            Collection
                        </p>

                        <h2 className="text-4xl font-bold text-purple-700 mt-3">

                            ₹{Number(employee.total_collection).toLocaleString("en-IN")}

                        </h2>

                    </div>

                </div>
                <div className="bg-white rounded-xl shadow-md p-6">

                    <h2 className="text-2xl font-bold text-gray-900 mb-6">

                        Assigned Dealers

                    </h2>

                    <table className="w-full">

                        <thead>

                            <tr className="border-b">

                                <th className="text-left py-3 text-gray-800 font-bold text-lg">
                                    Dealer
                                </th>

                                <th className="text-left py-3 text-gray-800 font-bold text-lg">
                                    Route
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {employee.dealers.map((dealer: any) => (

                                <tr
                                    key={dealer.id}
                                    className="border-b"
                                >

                                    <td className="py-4 font-semibold text-gray-900 text-lg">

                                        🏪 {dealer.dealer_name}

                                    </td>

                                    <td className="py-4 font-semibold text-gray-900 text-lg">

                                        {dealer.route_name}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>
                {/* Recent Visit History */}

                <div className="bg-white rounded-xl shadow-md p-6 mt-8">

                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                        Recent Visit History
                    </h2>

                    <table className="w-full">

                        <thead>

                            <tr className="border-b">

                                <th className="text-left py-3 text-gray-800 font-bold">
                                    Dealer
                                </th>

                                <th className="text-left py-3 text-gray-800 font-bold">
                                    Date
                                </th>

                                <th className="text-left py-3 text-gray-800 font-bold">
                                    Status
                                </th>

                                <th className="text-left py-3 text-gray-800 font-bold">
                                    Collection
                                </th>

                                <th className="text-left py-3 text-gray-800 font-bold">
                                    Remarks
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {employee.visitHistory.map((visit: any, index: number) => (

                                <tr
                                    key={index}
                                    className="border-b hover:bg-gray-50"
                                >

                                    <td className="py-4 font-semibold text-gray-900">
                                        🏪 {visit.dealer_name}
                                    </td>

                                    <td className="text-gray-700">
                                        {new Date(visit.visit_date).toLocaleDateString("en-IN")}
                                    </td>

                                    <td>

                                        <span
                                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                                visit.status === "COMPLETED"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-orange-100 text-orange-700"
                                            }`}
                                        >
                                            {visit.status}
                                        </span>

                                    </td>

                                    <td className="font-bold text-purple-700">

                                        ₹{Number(visit.collection_amount).toLocaleString("en-IN")}

                                    </td>

                                    <td className="text-gray-700">

                                        {visit.remarks || "-"}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

        </ProtectedRoute>

    );

}