"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/axios";

export default function EmployeeDashboard() {

    const [employee, setEmployee] = useState<any>(null);

    const employeeId = employee?.id||null;

    const [report, setReport] = useState<any>(null);

    const [dealers, setDealers] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);

    const [showCheckoutModal, setShowCheckoutModal] = useState(false);

    const [selectedDealer, setSelectedDealer] = useState<any>(null);

    const [collectionAmount, setCollectionAmount] = useState("");

    const [remarks, setRemarks] = useState("");

    const statusConfig: any = {

        PENDING: {
            label: "Pending",
            color: "text-gray-600",
        },

        IN_PROGRESS: {
            label: "In Progress",
            color: "text-orange-600",
        },

        COMPLETED: {
            label: "Completed",
            color: "text-green-600",
        }

    };

    const fetchDealers = async (employeeId: number) => {

        try {

            const response = await api.get(
                `/employees/${employeeId}/today-route`
            );

            setDealers(response.data);

        } catch (error) {

            console.error(error);

        }

    };

    const fetchReport = async () => {

        try {

            const response = await api.get(
                "/reports/monthly"
            );

            setReport(response.data[0]);

        } catch (error) {

            console.error(error);

        }

    };
    const handleCheckIn = async (dealerId: number) => {

        try {

            if (!employee?.id) {

                alert("Employee not found.");

                return;

            }

            await api.post(

                "/visits/checkin",

                {

                    employee_id: employee.id,

                    dealer_id: dealerId

                }

            );

            alert("Check In Successful");

            await fetchReport();

            await fetchDealers(employee.id);

        }

        catch (error: any) {

            if (error.response?.data?.message) {

                alert(error.response.data.message);

            }

            else {

                alert("Check In Failed");

            }

        }

    };
    // =========================
    // Complete Visit
    // =========================
    const handleCheckout = async () => {
        if (!selectedDealer) {

            alert("No dealer selected.");

            return;

        }
        try {

            await api.post(

                "/visits/checkout",

                {

                    visit_id: selectedDealer.visit_id,

                    collection_amount: Number(collectionAmount) || 0,

                    remarks: remarks

                }

            );

            alert("Visit Completed Successfully");

            setShowCheckoutModal(false);

            setCollectionAmount("");

            setRemarks("");

            setSelectedDealer(null);

            await fetchReport();

            await fetchDealers();

        }

        catch (error: any) {

            if (error.response?.data?.message) {

                alert(error.response.data.message);

            }

            else {

                alert("Checkout Failed");

            }

        }

    };
    useEffect(() => {

        const savedEmployee = JSON.parse(
            localStorage.getItem("employee") || "{}"
        );

        setEmployee(savedEmployee);

        const loadData = async () => {

            await fetchReport();

            await fetchDealers(savedEmployee.id);

            setLoading(false);

        };

        if (savedEmployee?.id) {

            loadData();

        }

    }, []);
    if (loading) {

        return (

            <ProtectedRoute>

                <div className="min-h-screen flex items-center justify-center">

                    Loading...

                </div>

            </ProtectedRoute>

        );

    }
    return (

        <ProtectedRoute>

            <div className="min-h-screen bg-gray-100">

                {/* Header */}

                <header className="bg-blue-800 shadow">

                    <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">

                        <div>

                            <h1 className="text-3xl font-bold text-white">
                                S N G
                            </h1>

                            <p className="text-blue-100 text-sm">
                                Employee Dashboard
                            </p>

                        </div>

                        <div className="flex items-center gap-3">

                            <div className="w-11 h-11 rounded-full bg-white text-blue-800 flex items-center justify-center font-bold text-lg">

                                {employee?.name?.charAt(0)}

                            </div>

                            <div>

                                <p className="text-white font-semibold">
                                    {employee?.name}
                                </p>

                                <p className="text-blue-100 text-sm">
                                    {employee?.designation}
                                </p>

                            </div>

                        </div>

                    </div>

                </header>

                <main className="max-w-7xl mx-auto px-6 py-8">

                    {/* Welcome */}

                    <div className="mb-8">

                        <h2 className="text-3xl font-bold text-gray-900">

                            Welcome,
                            <span className="text-blue-800">
                                {" "}{employee?.name}
                            </span>

                        </h2>

                        <p className="text-gray-600 mt-2">

                            Here is your dealer visit summary.

                        </p>

                    </div>

                    {/* Statistics */}

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">

                        <div className="bg-white rounded-xl shadow-sm p-5">

                            <p className="text-gray-500 text-sm">

                                Today's Route

                            </p>

                            <h3 className="text-3xl font-bold text-blue-800 mt-2">

                                {dealers.length > 0
                                    ? dealers[0].route_name
                                    : "-"}

                            </h3>

                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-5">

                            <p className="text-gray-500 text-sm">

                                Assigned Dealers

                            </p>

                            <h3 className="text-3xl font-bold text-gray-900 mt-2">
                                {report?.assigned_dealers || 0}
                            </h3>

                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-5">

                            <p className="text-gray-500 text-sm">

                                Visited Dealers

                            </p>

                            <h3 className="text-3xl font-bold text-green-600 mt-2">

                                {report?.visited_dealers || 0}

                            </h3>

                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-5">

                            <p className="text-gray-500 text-sm">
                                Collection
                            </p>

                            <h3 className="text-3xl font-bold text-gray-900 mt-2">
                                ₹{report?.total_collection || 0}
                            </h3>

                        </div>

                    </div>
                    {/* Today's Dealers */}

                    <div className="mb-5">

                        <h3 className="text-2xl font-bold text-blue-800">

                            Today's Dealers

                        </h3>

                    </div>

                    <div className="space-y-5">

                        {dealers.length === 0 && (

                            <div className="bg-white rounded-xl shadow-sm p-8 text-center">

                                <h3 className="text-2xl font-semibold text-gray-700">

                                    No Dealers Assigned Today

                                </h3>

                            </div>

                        )}

                        {dealers.map((dealer) => (

                            <div

                                key={dealer.dealer_id}

                                className="
                                bg-white
                                rounded-2xl
                                shadow-sm
                                border
                                border-gray-200
                                p-6
                                "

                            >

                                <div className="flex flex-col lg:flex-row justify-between items-center gap-6">

                                    <div className="flex items-start gap-5">

                                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-3xl">

                                            🏪

                                        </div>

                                        <div>

                                            <h2 className="text-2xl font-bold text-gray-900">

                                                {dealer.dealer_name}

                                            </h2>

                                            <p className="text-gray-600 mt-2">

                                                🛣 Route :
                                                {" "}
                                                {dealer.route_name}

                                            </p>

                                            <p className="text-gray-600 mt-1">

                                                📅 Visit Day :
                                                {" "}
                                                {dealer.visit_day}

                                            </p>

                                            <p

                                                className={`
                                                mt-3
                                                font-semibold
                                                ${statusConfig[dealer.status]?.color}
                                                `}

                                            >

                                                Status :
                                                {" "}
                                                {statusConfig[dealer.status]?.label}

                                            </p>

                                        </div>

                                    </div>

                                    <div className="flex flex-col gap-3">

                                        {dealer.status === "PENDING" && (

                                            <button

                                                onClick={() =>
                                                    handleCheckIn(
                                                        dealer.dealer_id
                                                    )
                                                }

                                                className="
                                                bg-blue-800
                                                hover:bg-blue-900
                                                text-white
                                                px-6
                                                py-3
                                                rounded-lg
                                                font-semibold
                                                "

                                            >

                                                Check In

                                            </button>

                                        )}

                                        {dealer.status === "IN_PROGRESS" && (

                                            <button

                                                onClick={() => {

                                                    setSelectedDealer(dealer);

                                                    setShowCheckoutModal(true);

                                                }}

                                                className="
                                                bg-orange-500
                                                hover:bg-orange-600
                                                text-white
                                                px-6
                                                py-3
                                                rounded-lg
                                                font-semibold
                                                "

                                            >

                                                Complete Visit

                                            </button>

                                        )}

                                        {dealer.status === "COMPLETED" && (

                                            <button

                                                disabled

                                                className="
                                                bg-green-600
                                                text-white
                                                px-6
                                                py-3
                                                rounded-lg
                                                cursor-not-allowed
                                                "

                                            >

                                                Completed

                                            </button>

                                        )}

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                    {/* Checkout Modal */}

                    {showCheckoutModal && (

                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

                            <div className="bg-white rounded-2xl shadow-2xl w-[500px] p-8">

                                <h2 className="text-3xl font-bold text-gray-900 mb-6">

                                    Complete Visit

                                </h2>

                                <label className="block text-gray-700 font-semibold mb-2">

                                    Collection Amount

                                </label>

                                <input

                                    type="number"

                                    value={collectionAmount}

                                    onChange={(e) =>
                                        setCollectionAmount(e.target.value)
                                    }

                                    className="
                                    w-full
                                    border
                                    border-gray-300
                                    rounded-lg
                                    px-4
                                    py-3
                                    text-gray-900
                                    mb-5
                                    "

                                    placeholder="Enter Collection Amount"

                                />

                                <label className="block text-gray-700 font-semibold mb-2">

                                    Remarks

                                </label>

                                <textarea

                                    rows={4}

                                    value={remarks}

                                    onChange={(e) =>
                                        setRemarks(e.target.value)
                                    }

                                    className="
                                    w-full
                                    border
                                    border-gray-300
                                    rounded-lg
                                    px-4
                                    py-3
                                    text-gray-900
                                    "

                                    placeholder="Enter Visit Remarks"

                                />

                                <div className="flex justify-end gap-4 mt-8">

                                    <button

                                        onClick={() => {

                                            setShowCheckoutModal(false);

                                            setSelectedDealer(null);

                                            setCollectionAmount("");

                                            setRemarks("");

                                        }}

                                        className="
                                        bg-gray-300
                                        hover:bg-gray-400
                                        px-6
                                        py-3
                                        rounded-lg
                                        "

                                    >

                                        Cancel

                                    </button>

                                    <button

                                        onClick={handleCheckout}

                                        className="
                                        bg-blue-800
                                        hover:bg-blue-900
                                        text-white
                                        px-6
                                        py-3
                                        rounded-lg
                                        "

                                    >

                                        Complete Visit

                                    </button>

                                </div>

                            </div>

                        </div>

                    )}

                </main>

            </div>

        </ProtectedRoute>

    );

}