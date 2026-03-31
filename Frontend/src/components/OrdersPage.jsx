import { useEffect, useState } from "react";
import { ORDER_API, apiCall } from "../utils/api";
import { Skeleton } from "./Skeleton";

export function OrdersPage({ userId, showToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await apiCall("GET", ORDER_API, `/getorders?user_id=${userId}&page=1&page_size=50`);
      setOrders(data.orders || []);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [userId]);

  const handleCancel = async (orderId) => {
    try {
      await apiCall("PATCH", ORDER_API, `/updatestatus/${orderId}`, { status: "cancelled" });
      showToast("Order cancelled successfully");
      fetchOrders();
    } catch (e) {
      showToast("Failed to cancel order: " + e.message, "error");
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "16px" }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ background: "#fff", padding: "20px", borderRadius: "16px", border: "1.5px solid #e5e7eb" }}>
            <Skeleton w="200px" h="24px" />
            <div style={{ marginTop: "16px", display: "flex", gap: "12px" }}>
               <Skeleton w="80px" h="80px" r="10px" />
               <Skeleton w="80px" h="80px" r="10px" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div style={{ textAlign: "center", padding: "6rem 0", color: "#d1d5db" }}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ margin: "0 auto 16px" }}><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
        <p style={{ fontSize: "18px", fontWeight: 700, color: "#9ca3af" }}>No orders yet</p>
        <p style={{ fontSize: "13px", color: "#d1d5db", marginTop: "8px" }}>When you place an order, it will appear here.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem", display: "flex", flexDirection: "column", gap: "20px" }}>
      <h2 style={{ fontSize: "28px", fontWeight: 800, color: "#111827", letterSpacing: "-0.04em", marginBottom: "8px" }}>My Orders</h2>
      
      {orders.map((order) => {
        const isCancellable = order.status === "pending";
        return (
          <div key={order.order_id} style={{ background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: "16px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
            <div style={{ background: "#f9fafb", padding: "16px 24px", borderBottom: "1px solid #e5e7eb", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
              <div style={{ display: "flex", gap: "24px" }}>
                 <div>
                    <p style={{ fontSize: "11px", color: "#6b7280", fontWeight: 700, textTransform: "uppercase" }}>Order Placed</p>
                    <p style={{ fontSize: "13px", color: "#111827", fontWeight: 600, marginTop: "2px" }}>{new Date(order.created_at).toLocaleDateString()}</p>
                 </div>
                 <div>
                    <p style={{ fontSize: "11px", color: "#6b7280", fontWeight: 700, textTransform: "uppercase" }}>Total</p>
                    <p style={{ fontSize: "13px", color: "#111827", fontWeight: 600, marginTop: "2px" }}>₹{order.total_price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                 </div>
                 <div>
                    <p style={{ fontSize: "11px", color: "#6b7280", fontWeight: 700, textTransform: "uppercase" }}>Order #</p>
                    <p style={{ fontSize: "13px", color: "#111827", fontWeight: 600, marginTop: "2px" }}>{order.order_id}</p>
                 </div>
              </div>
              
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                 <span style={{
                    padding: "6px 14px", borderRadius: "99px", fontSize: "12px", fontWeight: 700, textTransform: "capitalize",
                    background: order.status === "delivered" ? "#dcfce7" : order.status === "cancelled" ? "#fee2e2" : order.status === "shipped" ? "#dbeafe" : "#fef3c7",
                    color: order.status === "delivered" ? "#166534" : order.status === "cancelled" ? "#991b1b" : order.status === "shipped" ? "#1e40af" : "#92400e"
                 }}>
                    {order.status}
                 </span>
                 {isCancellable && (
                    <button onClick={() => handleCancel(order.order_id)}
                       style={{ background: "#fff", border: "1.5px solid #fca5a5", color: "#dc2626", padding: "6px 14px", borderRadius: "99px", fontSize: "12px", fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}
                       onMouseOver={e => { e.target.style.background = "#fef2f2"; }}
                       onMouseOut={e => { e.target.style.background = "#fff"; }}>
                       Cancel Order
                    </button>
                 )}
              </div>
            </div>
            
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
              {order.items.map((item) => (
                <div key={item.order_item_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                   <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                      <div style={{ width: "64px", height: "64px", background: "#f3f4f6", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                         {item.image_url ? (
                             <img src={item.image_url} alt={item.product_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                         ) : (
                             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
                         )}
                      </div>
                      <div>
                         <p style={{ fontSize: "14px", fontWeight: 700, color: "#111827" }}>{item.product_name || `Product #${item.product_id}`}</p>
                         <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>Qty: {item.quantity}</p>
                      </div>
                   </div>
                   <div style={{ fontSize: "14px", fontWeight: 700, color: "#111827" }}>
                      ₹{item.total_price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                   </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
