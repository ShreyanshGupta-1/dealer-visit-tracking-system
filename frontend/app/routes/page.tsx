"use client";
import AdminHeader from "@/components/AdminHeader";
import { useEffect, useState } from "react";
import axios from "axios";

export default function RoutesPage() {
  const [routes, setRoutes] = useState<any[]>([]);

  const [showAddRouteModal, setShowAddRouteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [selectedRoute, setSelectedRoute] = useState<any>(null);

  const [routeName, setRouteName] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");

  const [search, setSearch] = useState("");

  const fetchRoutes = async () => {
    try {
      const response = await axios.get("http://localhost:5000/routes");

      setRoutes(response.data);
    } catch (error) {
      console.error(error);
    }
  };
  const handleAddRoute = async () => {
    if (!routeName || !city) {
      alert("Route Name and City are required.");
      return;
    }
    try {
      await axios.post("http://localhost:5000/routes", {
        route_name: routeName,
        city,
        description,
      });

      alert("Route Added Successfully");

      setRouteName("");
      setCity("");
      setDescription("");
      setSelectedRoute(null);
      setShowAddRouteModal(false);

      fetchRoutes();
    } catch (error) {
      console.error(error);

      alert("Failed To Add Route");
    }
  };

  const openEditModal = (route: any) => {
    setSelectedRoute(route);

    setRouteName(route.route_name);
    setCity(route.city);
    setDescription(route.description);

    setShowEditModal(true);
  };

  const handleUpdateRoute = async () => {
    if (!routeName || !city) {
      alert("Route Name and City are required.");
      return;
    }
    try {
      await axios.put(
        `http://localhost:5000/routes/${selectedRoute.id}`,

        {
          route_name: routeName,
          city,
          description,
        },
      );

      alert("Route Updated Successfully");

      setShowEditModal(false);
      setSelectedRoute(null);
      setRouteName("");
      setCity("");
      setDescription("");

      fetchRoutes();
    } catch (error) {
      console.error(error);

      alert("Update Failed");
    }
  };
  const handleDeleteRoute = async (id: number) => {
    const confirmDelete = confirm(
      "Are you sure you want to delete this route?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/routes/${id}`);

      alert("Route Deleted Successfully");

      fetchRoutes();
    } catch (error) {
      console.error(error);

      alert("Delete Failed");
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      {/* Header */}
      <AdminHeader />

      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Heading */}

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-bold text-gray-900">
              Route Management
            </h2>

            <p className="text-gray-600 mt-2">
              Manage all sales routes across SNG.
            </p>
          </div>

          <button
            onClick={() => {
                setSelectedRoute(null);
                setRouteName("");
                setCity("");
                setDescription("");
                setShowEditModal(false);
                setShowAddRouteModal(true);
            }}
            className="
                        bg-blue-800
                        hover:bg-blue-900
                        text-white
                        px-6
                        py-3
                        rounded-xl
                        font-semibold
                        shadow-md
                        "
          >
            + Add Route
          </button>
        </div>

        {/* Statistics */}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">🛣</div>

            <p className="text-gray-500">Total Routes</p>

            <h2 className="text-3xl font-bold text-blue-800">
              {routes.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">📍</div>

            <p className="text-gray-500">Cities</p>

            <h2 className="text-3xl font-bold">
              {[...new Set(routes.map((r: any) => r.city))].length}
            </h2>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">🏙️</div>

            <p className="text-gray-500">Available Routes</p>

            <h2 className="text-3xl font-bold text-green-600">
              {routes.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">📋</div>

            <p className="text-gray-500">Configured Routes</p>

            <h2 className="text-3xl font-bold">
              {[...new Set(routes.map((r: any) => r.city))].length}
            </h2>
          </div>
        </div>

        {/* Search */}

        <div className="bg-white rounded-xl shadow-sm p-5 mb-8">
          <input
            type="text"
            placeholder="🔍 Search Route..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
                        w-full
                        border
                        border-gray-300
                        rounded-lg
                        px-5
                        py-3
                        text-gray-900
                        focus:outline-none
                        focus:ring-2
                        focus:ring-blue-800
                        "
          />
        </div>

        {/* Route Cards */}

        <div className="space-y-6">
          {routes

            .filter((route) =>
              route.route_name.toLowerCase().includes(search.toLowerCase()),
            )

            .map((route) => (
              <div
                key={route.id}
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
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {route.route_name}
                    </h2>

                    <p className="text-gray-600 mt-2">📍 City : {route.city}</p>

                    <p className="text-gray-600 mt-2">
                      📝 Description : {route.description}
                    </p>

                    <p className="text-gray-500 mt-2">Route ID : {route.id}</p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => openEditModal(route)}
                      className="
                                            bg-blue-800
                                            hover:bg-blue-900
                                            text-white
                                            px-5
                                            py-3
                                            rounded-lg
                                            "
                    >
                      ✏ Edit Route
                    </button>

                    <button
                      onClick={() => handleDeleteRoute(route.id)}
                      className="
                                            bg-red-600
                                            hover:bg-red-700
                                            text-white
                                            px-5
                                            py-3
                                            rounded-lg
                                            "
                    >
                      🗑 Delete Route
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
        {(showAddRouteModal || showEditModal) && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-xl w-[500px] p-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                {showEditModal ? "Edit Route" : "Add Route"}
              </h2>

              <div className="space-y-5">
                <input
                  type="text"
                  placeholder="Route Name"
                  value={routeName}
                  onChange={(e) => setRouteName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />

                <input
                  type="text"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />

                <textarea
                  placeholder="Description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />
              </div>

              <div className="flex justify-end gap-4 mt-8">
                <button
                  onClick={() => {
                    setShowAddRouteModal(false);
                    setShowEditModal(false);

                    setSelectedRoute(null);

                    setRouteName("");
                    setCity("");
                    setDescription("");
                  }}
                  className="px-6 py-3 rounded-lg bg-gray-300"
                >
                  Cancel
                </button>

                <button
                  onClick={showEditModal ? handleUpdateRoute : handleAddRoute}
                  className="px-6 py-3 bg-blue-800 hover:bg-blue-900 text-white rounded-lg"
                >
                  {showEditModal ? "Update Route" : "Save Route"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
