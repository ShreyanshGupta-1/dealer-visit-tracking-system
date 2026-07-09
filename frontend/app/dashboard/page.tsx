"use client";
import AdminHeader from "@/components/AdminHeader";
import Link from "next/link";
import api from "@/lib/axios";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect, useState } from "react";
export default function Dashboard() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const fetchDashboardStats = async () => {
    try {
      const response = await api.get("/dashboard/stats");
      setStats(response.data);
    } catch (error) {
      console.error(error);
    }
  };
  const fetchEmployees = async () => {
    try {
      const response = await api.get("/dashboard/employees");

      setEmployees(response.data);
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
    fetchDashboardStats();
    fetchEmployees();
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <AdminHeader />

        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Welcome */}
          <h2 className="text-4xl font-bold text-gray-900">Welcome, Amit 👋</h2>

          <p className="text-gray-600 mt-2">Administrator Dashboard</p>

          <p className="text-gray-500">
            Monitor employees, dealers, routes and overall business performance.
          </p>
          {/* KPI Cards */}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
              <p className="text-gray-500 text-sm">Total Employees</p>

              <h2 className="text-4xl font-bold text-blue-700 mt-3">
                {stats?.totalEmployees || 0}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
              <p className="text-gray-500 text-sm">Total Dealers</p>

              <h2 className="text-4xl font-bold text-green-600 mt-3">
                {stats?.totalDealers || 0}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
              <p className="text-gray-500 text-sm">Total Routes</p>

              <h2 className="text-4xl font-bold text-orange-500 mt-3">
                {stats?.totalRoutes || 0}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
              <p className="text-gray-500 text-sm">Total Collection</p>

              <h2 className="text-4xl font-bold text-purple-700 mt-3">
                ₹{stats?.totalCollection?.toLocaleString("en-IN") || 0}
              </h2>
            </div>
          </div>
          {/* Visit Statistics */}
          <h2 className="text-2xl font-bold text-gray-900 mb-5">
            Visit Statistics
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
              <p className="text-gray-500 text-sm">Total Visits</p>

              <h2 className="text-4xl font-bold text-blue-700 mt-3">
                {stats?.completedVisits || 0}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
              <p className="text-gray-500 text-sm">Unique Dealers Visited</p>

              <h2 className="text-4xl font-bold text-green-600 mt-3">
                {stats?.uniqueDealersVisited || 0}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
              <p className="text-gray-500 text-sm">Pending Visits</p>

              <h2 className="text-4xl font-bold text-orange-500 mt-3">
                {stats?.pendingVisits || 0}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
              <p className="text-gray-500 text-sm">Missed Visits</p>

              <h2 className="text-4xl font-bold text-red-600 mt-3">
                {stats?.missedVisits || 0}
              </h2>
            </div>
          </div>
          {/* Employee Performance */}

          <h2 className="text-2xl font-bold text-gray-900 mb-5">
            Employee Performance
          </h2>

          <div className="bg-white rounded-xl shadow-md overflow-hidden mb-10">
            <table className="w-full">
              <thead className="bg-blue-800 text-white">
                <tr>
                  <th className="text-left px-6 py-4">Employee</th>

                  <th className="text-center px-6 py-4">Assigned Dealers</th>

                  <th className="text-center px-6 py-4">Completed Visits</th>

                  <th className="text-center px-6 py-4">Collection</th>

                  <th className="text-center px-6 py-4">Performance</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4">

                      <Link
                          href={`/employees/${employee.id}`}
                          className="font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                      >
                          {employee.employee_name}
                      </Link>

                  </td>

                    <td className="text-center font-bold text-blue-700 text-lg">{employee.assigned_dealers}</td>

                    <td className="text-center font-bold text-blue-700 text-lg">{employee.completed_visits}</td>

                    <td className="text-center font-semibold text-blue-600">
                      ₹
                      {Number(employee.total_collection).toLocaleString(
                        "en-IN",
                      )}
                    </td>

                    <td className="text-center">
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                        Excellent
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
