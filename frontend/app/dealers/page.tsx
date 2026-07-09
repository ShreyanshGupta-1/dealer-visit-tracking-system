"use client";
import AdminHeader from "@/components/AdminHeader";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
export default function DealersPage() {

    const [dealers, setDealers] = useState<any[]>([]);
    const [routes, setRoutes] = useState<any[]>([]);
    const [routeId, setRouteId] = useState("");
    const [showAddDealerModal, setShowAddDealerModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedDealer, setSelectedDealer] = useState<any>(null);

    const [dealerName, setDealerName] = useState("");
    const [address, setAddress] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [phone, setPhone] = useState("");
    const [search, setSearch] = useState("");
    const fetchDealers = async () => {
        try {
            const response = await api.get(
                "/dealers"
            );

            setDealers(response.data);

        } catch (error) {
            console.error(error);
        }
    };
    const fetchRoutes = async () => {

        try {

            const response = await api.get("/routes");

            setRoutes(response.data);

        } catch (error) {

            console.error(error);

        }

    };
    const handleAddDealer = async () => {

        try {

            await api.post(
                "/dealers",
                {
                    dealer_name: dealerName,
                    address,
                    phone,
                    latitude,
                    longitude
                }
            );

            alert("Dealer Added Successfully");

            setDealerName("");
            setAddress("");
            setPhone("");
            setLatitude("");
            setLongitude("");

            setShowAddDealerModal(false);

            fetchDealers();

        } catch (error) {

            console.error(error);

            alert("Failed to Add Dealer");

        }

    };
    const openEditModal = (dealer: any) => {

        setSelectedDealer(dealer);

        setDealerName(dealer.dealer_name);
        setAddress(dealer.address);
        setPhone(dealer.phone || "");
        setLatitude(dealer.latitude);
        setLongitude(dealer.longitude);
        setRouteId(dealer.route_id?.toString() || "");
        setShowEditModal(true);

    };
    const handleUpdateDealer = async () => {

        try {

            await api.put(

                `/dealers/${selectedDealer.id}`,

                {
                    dealer_name: dealerName,
                    address,
                    phone,
                    latitude,
                    longitude,
                    route_id: Number(routeId)
                }

            );

            alert("Dealer Updated Successfully");

            setShowEditModal(false);

            setDealerName("");
            setAddress("");
            setPhone("");
            setLatitude("");
            setLongitude("");

            fetchDealers();

        } catch (error) {

            console.error(error);

            alert("Update Failed");

        }

    };
    const handleDeleteDealer = async (id: number) => {

        const confirmDelete = confirm(
            "Are you sure you want to delete this dealer?"
        );

        if (!confirmDelete) return;

        try {

            await api.delete(
                `/dealers/${id}`
            );

            alert("Dealer Deleted Successfully");

            fetchDealers();

        } catch (error) {

            console.error(error);

            alert("Delete Failed");

        }

    };

    useEffect(() => {
        fetchDealers();
        fetchRoutes();
    }, []);

    return (

        <div className="min-h-screen bg-gray-100 text-gray-900">

            <AdminHeader />

            <main className="max-w-7xl mx-auto px-8 py-8">

            {/* Page Heading */}
            <div className="flex justify-between items-center mb-8">

                <div>

                    <h2 className="text-4xl font-bold text-gray-900">
                        Dealer Management
                    </h2>

                    <p className="text-gray-600 mt-2">
                        Manage dealers, locations and routes across SNG.
                    </p>

                </div>

                <button
                    onClick={() => setShowAddDealerModal(true)}
                    className="
                    bg-blue-800
                    hover:bg-blue-900
                    text-white
                    px-6
                    py-3
                    rounded-xl
                    font-semibold
                    shadow-md
                    transition
                    "
                >
                    + Add Dealer
                </button>

            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

                <div className="bg-white rounded-xl shadow-sm p-6">

                    <div className="text-4xl mb-3">
                        🏪
                    </div>

                    <p className="text-gray-500">
                        Total Dealers
                    </p>

                    <h2 className="text-3xl font-bold text-blue-800">
                        {dealers.length}
                    </h2>

                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">

                    <div className="text-4xl mb-3">
                        📍
                    </div>

                    <p className="text-gray-500">
                        Cities
                    </p>

                    <h2 className="text-3xl font-bold">
                        {[...new Set(dealers.map((d:any)=>d.address))].length}
                    </h2>

                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">

                    <div className="text-4xl mb-3">
                        🛣
                    </div>

                    <p className="text-gray-500">
                        Routes
                    </p>

                    <h2 className="text-3xl font-bold">
                        {
                            [...new Set(
                                dealers
                                    .filter((dealer: any) => dealer.route_name)
                                    .map((dealer: any) => dealer.route_name)
                            )].length
                        }
                    </h2>

                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">

                    <div className="text-4xl mb-3">
                        🟢
                    </div>

                    <p className="text-gray-500">
                        Active Dealers
                    </p>

                    <h2 className="text-3xl font-bold text-green-600">
                        {dealers.length}
                    </h2>

                </div>

            </div>

            {/* Search */}
            <div className="bg-white rounded-xl shadow-sm p-5 mb-8">

                <div className="flex gap-4">

                    <input
                        type="text"
                        placeholder="🔍 Search dealer..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="
                            flex-1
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

                    <select
                        className="
                        border
                        border-gray-300
                        rounded-lg
                        px-4
                        text-gray-700
                        "
                    >
                        <option>All Routes</option>
                        <option>A1</option>
                        <option>A2</option>
                    </select>

                </div>

            </div>

            {/* Dealer Cards */}

            <div className="space-y-6">

                {dealers
                    .filter((dealer) =>
                        dealer.dealer_name
                            .toLowerCase()
                            .includes(search.toLowerCase())
                    )
                    .map((dealer) => (

                    <div
                        key={dealer.id}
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

                        <div className="flex flex-col lg:flex-row justify-between gap-6">

                            {/* Dealer Information */}

                            <div className="flex-1">

                                <div className="flex items-center gap-3 mb-4">

                                    <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-2xl">
                                        🏪
                                    </div>

                                    <div>

                                        <h2 className="text-2xl font-bold text-gray-900">
                                            {dealer.dealer_name}
                                        </h2>

                                        <p className="text-gray-500">
                                            Dealer ID : {dealer.id}
                                        </p>

                                    </div>

                                </div>

                                <div className="grid md:grid-cols-2 gap-3">

                                    <p className="text-gray-700">
                                        📍 <span className="font-semibold">Address :</span> {dealer.address}
                                    </p>

                                    <p className="text-gray-700">
                                        📱 <span className="font-semibold">Phone :</span> {dealer.phone || "N/A"}
                                    </p>
                                    <p className="text-gray-700">
                                        🛣 <span className="font-semibold">Route :</span>

                                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full ml-2 font-semibold">
                                            {dealer.route_name || "Not Assigned"}
                                        </span>

                                    </p>
                                    <p className="text-gray-700">
                                        🧭 <span className="font-semibold">Latitude :</span> {dealer.latitude}
                                    </p>

                                    <p className="text-gray-700">
                                        🧭 <span className="font-semibold">Longitude :</span> {dealer.longitude}
                                    </p>

                                </div>

                                <div className="mt-5">

                                    <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold">
                                        Active
                                    </span>

                                </div>

                            </div>

                            {/* Buttons */}

                            <div className="flex flex-col justify-center gap-3 min-w-[170px]">

                                <button
                                    onClick={() => openEditModal(dealer)}
                                    className="bg-blue-800 hover:bg-blue-900 text-white px-5 py-2 rounded-lg"
                                >
                                    ✏ Edit Dealer
                                </button>

                                <button
                                    onClick={() => handleDeleteDealer(dealer.id)}
                                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                                >
                                    🗑 Delete Dealer
                                </button>

                                <a
                                    href={`https://www.google.com/maps?q=${dealer.latitude},${dealer.longitude}`}
                                    target="_blank"
                                    className="
                                    bg-green-600
                                    hover:bg-green-700
                                    text-white
                                    rounded-lg
                                    py-3
                                    text-center
                                    font-medium
                                    "
                                >
                                    📍 View Map
                                </a>

                            </div>

                        </div>

                    </div>

                ))}

            </div>
            {(showAddDealerModal || showEditModal) && (

            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">

                <div className="bg-white rounded-2xl shadow-xl w-[500px] p-8">

                    <h2 className="text-3xl font-bold text-gray-900 mb-6">
                        {showEditModal ? "Edit Dealer" : "Add Dealer"}
                    </h2>

                    <div className="space-y-5">

                        <input
                            type="text"
                            placeholder="Dealer Name"
                            value={dealerName}
                            onChange={(e)=>setDealerName(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        />

                        <input
                            type="text"
                            placeholder="Address"
                            value={address}
                            onChange={(e)=>setAddress(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        />

                        <input
                            type="text"
                            placeholder="Phone Number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        />
                        
                        <input
                            type="text"
                            placeholder="Latitude"
                            value={latitude}
                            onChange={(e)=>setLatitude(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        />

                        <input
                            type="text"
                            placeholder="Longitude"
                            value={longitude}
                            onChange={(e)=>setLongitude(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        />
                        <select
                            value={routeId}
                            onChange={(e) => setRouteId(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        >
                            <option value="">Select Route</option>

                            {routes.map((route: any) => (
                                <option
                                    key={route.id}
                                    value={route.id}
                                >
                                    {route.route_name}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="flex justify-end gap-4 mt-8">

                        <button
                            onClick={() => {

                                setShowAddDealerModal(false);

                                setShowEditModal(false);

                            }}
                            className="px-6 py-3 rounded-lg bg-gray-300"
                        >
                            Cancel
                        </button>

                        <button
                            onClick={showEditModal ? handleUpdateDealer : handleAddDealer}
                            className="px-6 py-3 bg-blue-800 text-white rounded-lg"
                        >
                            {showEditModal ? "Update Dealer" : "Save Dealer"}
                        </button>

                    </div>

                </div>

            </div>

            )}

            </main>

        </div>

    );
}