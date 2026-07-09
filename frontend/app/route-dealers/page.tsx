"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export default function RouteDealerPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [dealers, setDealers] = useState<any[]>([]);

  const [routeId, setRouteId] = useState("");
  const [dealerId, setDealerId] = useState("");

  // ===========================
  // Fetch Assignments
  // ===========================

  const fetchAssignments = async () => {
    try {
      const response = await axios.get("http://localhost:5000/route-dealers");

      setAssignments(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // ===========================
  // Fetch Routes
  // ===========================

  const fetchRoutes = async () => {
    try {
      const response = await axios.get("http://localhost:5000/routes");

      setRoutes(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // ===========================
  // Fetch Dealers
  // ===========================

  const fetchDealers = async () => {
    try {
      const response = await axios.get("http://localhost:5000/dealers");

      setDealers(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // ===========================
  // Assign Dealer
  // ===========================

  const handleAssignDealer = async () => {
    if (!routeId || !dealerId) {
      alert("Please select both Route and Dealer.");

      return;
    }

    try {
      await axios.post("http://localhost:5000/route-dealers", {
        route_id: Number(routeId),
        dealer_id: Number(dealerId),
      });

      alert("Dealer Assigned Successfully");

      setRouteId("");
      setDealerId("");

      fetchAssignments();
    } catch (error) {
      console.error(error);

      alert("Assignment Failed");
    }
  };
  // ===========================
  // Delete Assignment
  // ===========================

  const handleDeleteAssignment = async (id: number) => {
    const confirmDelete = confirm(
      "Are you sure you want to remove this assignment?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/route-dealers/${id}`);

      alert("Assignment Removed Successfully");

      fetchAssignments();
    } catch (error) {
      console.error(error);

      alert("Delete Failed");
    }
  };

  useEffect(() => {
    fetchAssignments();
    fetchRoutes();
    fetchDealers();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      {/* Header */}

      <header className="bg-blue-800 shadow">
        <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">S N G</h1>

            <p className="text-blue-100 text-sm">Route Dealer Assignment</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-bold text-gray-900">
              Route Dealer Assignment
            </h2>

            <p className="text-gray-600 mt-2">Assign dealers to routes.</p>
          </div>
        </div>

        {/* Statistics */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">🔗</div>

            <p className="text-gray-500">Total Assignments</p>

            <h2 className="text-3xl font-bold text-blue-800">
              {assignments.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">🛣️</div>

            <p className="text-gray-500">Routes</p>

            <h2 className="text-3xl font-bold">{routes.length}</h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">🏪</div>

            <p className="text-gray-500">Dealers</p>

            <h2 className="text-3xl font-bold">{dealers.length}</h2>
          </div>
        </div>
        {/* Assignment Form */}

        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <h3 className="text-2xl font-bold mb-6">Assign Dealer To Route</h3>

          <div className="grid md:grid-cols-3 gap-4">
            {/* Route Dropdown */}

            <select
              value={routeId}
              onChange={(e) => setRouteId(e.target.value)}
              className="
                            border
                            border-gray-300
                            rounded-lg
                            px-4
                            py-3
                            focus:outline-none
                            focus:ring-2
                            focus:ring-blue-700
                            "
            >
              <option value="">Select Route</option>

              {routes.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.route_name}
                </option>
              ))}
            </select>

            {/* Dealer Dropdown */}

            <select
              value={dealerId}
              onChange={(e) => setDealerId(e.target.value)}
              className="
                            border
                            border-gray-300
                            rounded-lg
                            px-4
                            py-3
                            focus:outline-none
                            focus:ring-2
                            focus:ring-blue-700
                            "
            >
              <option value="">Select Dealer</option>

              {dealers.map((dealer) => (
                <option key={dealer.id} value={dealer.id}>
                  {dealer.dealer_name}
                </option>
              ))}
            </select>

            {/* Assign Button */}

            <button
              onClick={handleAssignDealer}
              className="
                            bg-blue-800
                            hover:bg-blue-900
                            text-white
                            rounded-lg
                            font-semibold
                            px-6
                            py-3
                            transition-all
                            "
            >
              + Assign Dealer
            </button>
          </div>
        </div>

        {/* Assignment List */}

        <div className="space-y-6">
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="
                            bg-white
                            rounded-2xl
                            shadow-sm
                            hover:shadow-lg
                            hover:-translate-y-1
                            transition-all
                            duration-300
                            border
                            border-gray-200
                            p-6
                            "
            >
              <div className="flex justify-between items-center">
                {/* Assignment Info */}

                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-3xl">
                    🔗
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {assignment.route_name}
                    </h2>

                    <p className="text-gray-600 mt-2">
                      🏪 Dealer :
                      <span className="font-semibold">
                        {" "}
                        {assignment.dealer_name}
                      </span>
                    </p>

                    <div className="mt-4">
                      <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold">
                        Assigned
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delete Button */}

                <div>
                  <button
                    onClick={() => handleDeleteAssignment(assignment.id)}
                    className="
                                        bg-red-600
                                        hover:bg-red-700
                                        text-white
                                        px-6
                                        py-3
                                        rounded-lg
                                        font-semibold
                                        "
                  >
                    🗑 Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
