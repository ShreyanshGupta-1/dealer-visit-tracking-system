"use client";
import { useEffect, useState } from "react";
import axios from "axios";
export default function Dashboard() {
    const [report, setReport] = useState<any>(null);
    const [dealers, setDealers] = useState<any[]>([]);
    const fetchReport = async () => {
    try {
        const response = await axios.get(
        "http://localhost:5000/reports/monthly"
        );
        console.log(response.data);
        setReport(response.data[0]);
    } catch (error) {
        console.error(error);
    }
    };
    const fetchDealers = async () => {
    try {
        const response = await axios.get(
        "http://localhost:5000/employees/1/today-route"
        );

        setDealers(response.data);
    } catch (error) {
        console.error(error);
    }
    };
    useEffect(() => {
    fetchReport();
    fetchDealers();
    }, []);
  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <header className="bg-blue-800 shadow">
        <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">

          <div>
            <h1 className="text-3xl font-bold text-white">
              S N G
            </h1>

            <p className="text-blue-100 text-sm">
              Dealer Visit Management System
            </p>
          </div>

          <div className="flex items-center gap-6 text-white">

            <button>Dashboard</button>
            <button>Dealers</button>
            <button>Visits</button>
            <button>Reports</button>

            <div className="flex items-center gap-3 ml-6">
              <div className="w-10 h-10 rounded-full bg-white text-blue-800 flex items-center justify-center font-bold">
                A
              </div>

              <div>
                <p className="font-medium">Amit</p>
                <p className="text-xs text-blue-200">
                  Sales Executive
                </p>
              </div>
            </div>

          </div>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* Welcome */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Welcome Amit
          </h2>

          <p className="text-gray-600">
            Here is your performance summary for today.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <p className="text-gray-500 text-sm">
              Today's Route
            </p>

            <h3 className="text-3xl font-bold text-blue-800 mt-2">
              {dealers[0]?.route_name || "N/A"}
            </h3>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <p className="text-gray-500 text-sm">
              Dealers Assigned
            </p>

            <h3 className="text-3xl font-bold text-gray-900 mt-2">
              {report?.assigned_dealers || 0}
            </h3>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <p className="text-gray-500 text-sm">
              Dealers Visited
            </p>

            <h3 className="text-3xl font-bold text-green-600 mt-2">
              {report?.visited_dealers || 0}
            </h3>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <p className="text-gray-500 text-sm">
              Collection
            </p>

            <h3 className="text-3xl font-bold text-gray-900 mt-2">
              ₹{report?.total_collection || 0}
            </h3>
          </div>

        </div>

        {/* Dealer Section */}
        <div className="mb-4">
          <h3 className="text-2xl font-bold text-gray-900">
            Today's Dealers
          </h3>
        </div>
        <div className="mt-5">
        {dealers.map((dealer: any) => (
            <div
            key={dealer.dealer_id}
            className="bg-white rounded-xl shadow-sm p-6 mb-5 border border-gray-200"
            >
            <div className="flex justify-between items-center">

                <div>
                <h4 className="text-xl font-semibold text-gray-900">
                    {dealer.dealer_name}
                </h4>

                <p className="text-gray-600 mt-1">
                    Route: {dealer.route_name}
                </p>

                <p className="text-gray-600">
                    Visit Day: {dealer.visit_day}
                </p>

                <p className="mt-2 text-gray-700">
                    Status: Pending
                </p>
                </div>

                <button className="bg-blue-800 hover:bg-blue-900 text-white px-6 py-3 rounded-lg">
                Check In
                </button>

            </div>
            </div>
        ))}
        </div>
      </main>
    </div>
  );
}