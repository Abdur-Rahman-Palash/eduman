"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { getStudentOrders } from "@/app/actions/student";
import { generateInvoicePDF } from "@/lib/utils/invoicePDF";
import { motion } from "framer-motion";
import Link from "next/link";

export default function OrdersPage() {
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: ordersData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["studentOrders", session?.user?.id],
    queryFn: async () => {
      if (!session?.user?.id) return { success: false, orders: [] };
      const result = await getStudentOrders(session.user.id);
      return result;
    },
    enabled: !!session?.user?.id,
  });

  const orders = ordersData?.orders || [];

  const filteredOrders = orders.filter((order) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      order.course?.title?.toLowerCase().includes(search) ||
      order.id.toLowerCase().includes(search) ||
      order.status.toLowerCase().includes(search)
    );
  });

  const handleDownloadInvoice = async (order) => {
    try {
      // Fetch full order details for invoice
      const response = await fetch(`/api/orders/${order.id}`);
      if (response.ok) {
        const data = await response.json();
        const fullOrder = data.order || order;
        const pdf = generateInvoicePDF(fullOrder);
        pdf.save(`invoice-${order.id.slice(0, 8)}.pdf`);
      } else {
        // Fallback: generate PDF with available data
        const pdf = generateInvoicePDF(order);
        pdf.save(`invoice-${order.id.slice(0, 8)}.pdf`);
      }
    } catch (error) {
      console.error("Error generating invoice:", error);
      // Fallback: generate PDF with available data
      const pdf = generateInvoicePDF(order);
      pdf.save(`invoice-${order.id.slice(0, 8)}.pdf`);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "FAILED":
        return "bg-red-100 text-red-800";
      case "REFUNDED":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || ordersData?.error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error?.message || ordersData?.error || "Failed to load orders"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
          <p className="text-gray-600 mt-1">View your purchase history and invoices</p>
        </div>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-4"
      >
        <input
          type="text"
          placeholder="Search orders by course name, order ID, or status..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        />
      </motion.div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center"
        >
          <p className="text-gray-600 text-lg mb-4">
            {searchTerm ? "No orders found matching your search" : "No orders yet"}
          </p>
          {!searchTerm && (
            <Link
              href="/courses"
              className="text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              Browse Courses →
            </Link>
          )}
        </motion.div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    {order.course?.image && (
                      <img
                        src={order.course.image}
                        alt={order.course.title}
                        className="w-20 h-20 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-1">
                        {order.course?.title || order.description || "Course Purchase"}
                      </h3>
                      {order.course?.instructor && (
                        <p className="text-sm text-gray-600 mb-2">
                          Instructor: {order.course.instructor.name}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                        <span>
                          Order ID: <span className="font-mono">{order.id.slice(0, 8)}</span>
                        </span>
                        <span>
                          Date: {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">
                      {order.currency.toUpperCase()} {(order.amount / 100).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">Total Amount</p>
                  </div>
                  <button
                    onClick={() => handleDownloadInvoice(order)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center gap-2"
                  >
                    <span>📄</span>
                    Download Invoice
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Summary */}
      {orders.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-indigo-50 rounded-lg border border-indigo-200 p-6"
        >
          <h3 className="font-bold text-lg text-gray-900 mb-4">Order Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-green-600">
                {orders.filter((o) => o.status === "COMPLETED").length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-gray-900">
                {orders[0]?.currency.toUpperCase() || "USD"}{" "}
                {(
                  orders
                    .filter((o) => o.status === "COMPLETED")
                    .reduce((sum, o) => sum + o.amount, 0) / 100
                ).toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">
                {orders.filter((o) => o.status === "PENDING").length}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

