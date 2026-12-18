
// import "../../../styles/purchaseOrder/PurchaseOrderList.css";
// import { useEffect, useMemo, useState } from "react";
// import {
//   getAllPurchaseOrders,
//   deletePurchaseOrder,
// } from "../../../api/purchaseOrderApi";


// // dummy Data
// const dummyOrders = [
//   {
//     poId: 1,
//     poNo: "PO-2026-001",
//     poDate: "2026-12-10",
//     supplierName: "ABC Pharma Distributors",
//     poTotalAmount: 12500,
//     poStatus: "Draft",
//   },
//   {
//     poId: 2,
//     poNo: "PO-2026-002",
//     poDate: "2026-12-12",
//     supplierName: "XYZ Medical Distributors",
//     poTotalAmount: 18500,
//     poStatus: "Submitted",
//   },
//   {
//     poId: 3,
//     poNo: "PO-2026-003",
//     poDate: "2026-12-14",
//     supplierName: "MediCare Suppliers",
//     poTotalAmount: 22000,
//     poStatus: "Received",
//   },
//   {
//     poId: 4,
//     poNo: "PO-2026-004",
//     poDate: "2026-12-16",
//     supplierName: "HealthPlus Distributors",
//     poTotalAmount: 9500,
//     poStatus: "Partially_Received",
//   },
// ];


// function PurchaseOrderList({ onCreate, onView, onEdit }) {
//   const [orders, setOrders] = useState([]);
//   const [search, setSearch] = useState("");
//   const [status, setStatus] = useState("All");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let active = true;

//     getAllPurchaseOrders()
//       .then((response) => {
//         if (active) {
//           setOrders(Array.isArray(response) ? response : []);
//           setError("");
//         }
//       })
//       .catch((err) => {
//         if (active) {
//           setError(
//             err.response?.data?.message ||
//               "Unable to fetch Purchase Orders. Check backend connection."
//           );
//         }
//       })
//       .finally(() => {
//         if (active) setLoading(false);
//       });

//     return () => {
//       active = false;
//     };
//   }, []);



//   const handleRefresh = () => {
//     setLoading(true);
//     getAllPurchaseOrders()
//       .then((response) => {
//         setOrders(Array.isArray(response) ? response : []);
//         setError("");
//       })
//       .catch((err) => {
//         setError(
//           err.response?.data?.message ||
//             "Unable to fetch Purchase Orders. Check backend connection."
//         );
//       })
//       .finally(() => setLoading(false));
//   };

//   const getOrderStatus = (order) =>
//     order.poStatus || order.status || "Draft";

//   const filteredOrders = orders.filter((order) => {
//     const searchValue = search.toLowerCase();

//     const matchesSearch =
//       String(order.poNo || "").toLowerCase().includes(searchValue) ||
//       String(order.supplierName || "").toLowerCase().includes(searchValue);

//     const matchesStatus =
//       status === "All" || getOrderStatus(order) === status;

//     return matchesSearch && matchesStatus;
//   });

//   const statistics = useMemo(() => {
//     const totalAmount = orders.reduce(
//       (sum, order) => sum + Number(order.poTotalAmount || 0),
//       0
//     );

//     return {
//       total: orders.length,
//       draft: orders.filter(o => getOrderStatus(o) === "Draft").length,
//       submitted: orders.filter(o => getOrderStatus(o) === "Submitted").length,
//       received: orders.filter(o => getOrderStatus(o) === "Received").length,
//       totalAmount,
//     };
//   }, [orders]);

//   const formatDate = (value) => {
//     if (!value) return "-";

//     const date = new Date(value);
//     if (Number.isNaN(date.getTime())) return "-";

//     return date.toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const formatAmount = (value) =>
//     Number(value || 0).toLocaleString("en-IN", {
//       style: "currency",
//       currency: "INR",
//       minimumFractionDigits: 2,
//     });

//   const handleDelete = async (order) => {
//     const confirmDelete = window.confirm(
//       `Are you sure you want to delete ${order.poNo}?`
//     );

//     if (!confirmDelete) return;

//     try {
//       await deletePurchaseOrder(order.poId);

//       setOrders(previous =>
//         previous.filter(item => item.poId !== order.poId)
//       );

//       alert("Purchase Order deleted successfully.");
//     } catch (err) {
//       alert(
//         err.response?.data?.message ||
//         "Failed to delete Purchase Order."
//       );
//     }
//   };

//   const getStatusClass = (value) => {
//     switch (value) {
//       case "Draft":
//         return "draft";
//       case "Submitted":
//         return "submitted";
//       case "Partially_Received":
//         return "partial";
//       case "Received":
//         return "received";
//       case "Cancelled":
//         return "cancelled";
//       default:
//         return "draft";
//     }
//   };

//   return (
//     <div className="po-page">

//       <section className="po-heading">
//         <div>
//           <span className="po-eyebrow">PURCHASE MANAGEMENT</span>
//           <h1>Purchase Orders</h1>
//           <p>Manage, monitor and track all your purchase orders.</p>
//         </div>

//         <button className="po-create-btn" onClick={onCreate}>
//           + Create Purchase Order
//         </button>
//       </section>

//       {/* STATISTICS */}
//       <section className="po-stat-grid">

//         <div className="po-stat-card">
//           <div className="po-stat-icon">▤</div>
//           <p>Total Orders</p>
//           <h2>{statistics.total}</h2>
//           <span>All purchase orders</span>
//         </div>

//         <div className="po-stat-card">
//           <div className="po-stat-icon">◷</div>
//           <p>Draft Orders</p>
//           <h2>{statistics.draft}</h2>
//           <span>Orders in draft</span>
//         </div>

//         <div className="po-stat-card">
//           <div className="po-stat-icon">↗</div>
//           <p>Submitted Orders</p>
//           <h2>{statistics.submitted}</h2>
//           <span>Orders submitted</span>
//         </div>

//         <div className="po-stat-card">
//           <div className="po-stat-icon">✓</div>
//           <p>Received Orders</p>
//           <h2>{statistics.received}</h2>
//           <span>Orders received</span>
//         </div>

//         <div className="po-stat-card po-amount-card">
//           <div className="po-stat-icon">₹</div>
//           <p>Total Purchase Amount</p>
//           <h2>{formatAmount(statistics.totalAmount)}</h2>
//           <span>Combined order value</span>
//         </div>

//       </section>

//       {/* ORDER TABLE */}
//       <section className="po-list-card">

//         <div className="po-list-header">
//           <div>
//             <h2>All Purchase Orders</h2>
//             <p>View and manage your purchase order records.</p>
//           </div>

//           <span className="po-record-count">
//             {filteredOrders.length} Records
//           </span>
//         </div>

//         <div className="po-list-toolbar">

//           <input
//             type="search"
//             placeholder="Search PO number or supplier..."
//             value={search}
//             onChange={e => setSearch(e.target.value)}
//           />

//           <select
//             value={status}
//             onChange={e => setStatus(e.target.value)}
//           >
//             <option value="All">All Status</option>
//             <option value="Draft">Draft</option>
//             <option value="Submitted">Submitted</option>
//             <option value="Partially_Received">Partially Received</option>
//             <option value="Received">Received</option>
//             <option value="Cancelled">Cancelled</option>
//           </select>

//           <button
//             className="po-refresh-btn"
//             onClick={handleRefresh}
//             disabled={loading}
//           >
//             ↻ Refresh
//           </button>

//         </div>

//         {loading ? (
//           <div className="po-empty">
//             <h3>Loading Purchase Orders...</h3>
//             <p>Please wait.</p>
//           </div>
//         ) : error ? (
//           <div className="po-empty">
//             <h3>Unable to Load Data</h3>
//             <p>{error}</p>
//             <button className="po-refresh-btn" onClick={handleRefresh}>
//               Try Again
//             </button>
//           </div>
//         ) : filteredOrders.length === 0 ? (
//           <div className="po-empty">
//             <h3>No Purchase Orders Found</h3>
//             <p>
//               {orders.length === 0
//                 ? "No purchase orders are available."
//                 : "No records match your search or filter."}
//             </p>
//           </div>
//         ) : (
//           <div className="po-table-container">
//             <table className="po-table">
//               <thead>
//                 <tr>
//                   <th>#</th>
//                   <th>PO Number</th>
//                   <th>PO Date</th>
//                   <th>Supplier</th>
//                   <th>Total Amount</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {filteredOrders.map((order, index) => {
//                   const currentStatus = getOrderStatus(order);

//                   return (
//                     <tr key={order.poId}>
//                       <td>{index + 1}</td>
//                       <td>
//                         <strong>{order.poNo || "-"}</strong>
//                       </td>
//                       <td>{formatDate(order.poDate)}</td>
//                       <td>{order.supplierName || "-"}</td>
//                       <td>
//                         <strong>
//                           {formatAmount(order.poTotalAmount)}
//                         </strong>
//                       </td>
//                       <td>
//                         <span className={`po-status ${getStatusClass(currentStatus)}`}>
//                           {currentStatus.replaceAll("_", " ")}
//                         </span>
//                       </td>
//                       <td>
//                         <div className="po-actions">
//                           <button
//                             className="po-view-btn"
//                             onClick={() => onView?.(order.poId)}
//                           >
//                             View
//                           </button>

//                           <button
//                             className="po-edit-btn"
//                             onClick={() => onEdit?.(order.poId)}
//                           >
//                             Edit
//                           </button>

//                           <button
//                             className="po-delete-btn"
//                             onClick={() => handleDelete(order)}
//                           >
//                             Delete
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         )}

//         {!loading && !error && filteredOrders.length > 0 && (
//           <div className="po-list-footer">
//             Showing {filteredOrders.length} of {orders.length} Purchase Orders
//           </div>
//         )}

//       </section>
//     </div>
//   );
// }

// export default PurchaseOrderList;





import "../../../styles/purchaseOrder/PurchaseOrderList.css";
import { useEffect, useMemo, useState } from "react";

// ================= DUMMY PURCHASE ORDER DATA =================

const dummyOrders = [
  {
    poId: 1,
    poNo: "PO-2026-001",
    poDate: "2026-12-10",
    supplierName: "ABC Pharma Distributors",
    poTotalAmount: 12500,
    poStatus: "Draft",
  },
  {
    poId: 2,
    poNo: "PO-2026-002",
    poDate: "2026-12-12",
    supplierName: "XYZ Medical Distributors",
    poTotalAmount: 18500,
    poStatus: "Submitted",
  },
  {
    poId: 3,
    poNo: "PO-2026-003",
    poDate: "2026-12-14",
    supplierName: "MediCare Suppliers",
    poTotalAmount: 22000,
    poStatus: "Received",
  },
  {
    poId: 4,
    poNo: "PO-2026-004",
    poDate: "2026-12-16",
    supplierName: "HealthPlus Distributors",
    poTotalAmount: 9500,
    poStatus: "Partially_Received",
  },
  {
    poId: 5,
    poNo: "PO-2026-005",
    poDate: "2026-12-17",
    supplierName: "CityCare Pharma",
    poTotalAmount: 15000,
    poStatus: "Cancelled",
  },
];

// ================= PURCHASE ORDER LIST =================

function PurchaseOrderList({ onCreate, onView, onEdit }) {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load dummy data
  useEffect(() => {
    setOrders(dummyOrders);
    setError("");
    setLoading(false);
  }, []);

  // Refresh dummy data
  const handleRefresh = () => {
    setLoading(true);

    setTimeout(() => {
      setOrders([...dummyOrders]);
      setError("");
      setLoading(false);
    }, 500);
  };

  // Get order status
  const getOrderStatus = (order) =>
    order.poStatus || order.status || "Draft";

  // Search and status filter
  const filteredOrders = orders.filter((order) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      String(order.poNo || "").toLowerCase().includes(searchValue) ||
      String(order.supplierName || "").toLowerCase().includes(searchValue);

    const matchesStatus =
      status === "All" || getOrderStatus(order) === status;

    return matchesSearch && matchesStatus;
  });

  // Statistics
  const statistics = useMemo(() => {
    const totalAmount = orders.reduce(
      (sum, order) => sum + Number(order.poTotalAmount || 0),
      0
    );

    return {
      total: orders.length,
      draft: orders.filter(
        (o) => getOrderStatus(o) === "Draft"
      ).length,
      submitted: orders.filter(
        (o) => getOrderStatus(o) === "Submitted"
      ).length,
      received: orders.filter(
        (o) => getOrderStatus(o) === "Received"
      ).length,
      totalAmount,
    };
  }, [orders]);

  // Format date
  const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Format amount
  const formatAmount = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });

  // Delete order (frontend only)
  const handleDelete = (order) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${order.poNo}?`
    );

    if (!confirmDelete) return;

    setOrders((previous) =>
      previous.filter((item) => item.poId !== order.poId)
    );

    alert("Purchase Order deleted successfully.");
  };

  // Status CSS class
  const getStatusClass = (value) => {
    switch (value) {
      case "Draft":
        return "draft";
      case "Submitted":
        return "submitted";
      case "Partially_Received":
        return "partial";
      case "Received":
        return "received";
      case "Cancelled":
        return "cancelled";
      default:
        return "draft";
    }
  };

  return (
    <div className="po-page">

      {/* PAGE HEADER */}
      <section className="po-heading">
        <div>
          <span className="po-eyebrow">PURCHASE MANAGEMENT</span>
          <h1>Purchase Orders</h1>
          <p>Manage, monitor and track all your purchase orders.</p>
        </div>

        <button className="po-create-btn" onClick={onCreate}>
          + Create Purchase Order
        </button>
      </section>

      {/* STATISTICS */}
      <section className="po-stat-grid">

        <div className="po-stat-card">
          <div className="po-stat-icon">▤</div>
          <p>Total Orders</p>
          <h2>{statistics.total}</h2>
          <span>All purchase orders</span>
        </div>

        <div className="po-stat-card">
          <div className="po-stat-icon">◷</div>
          <p>Draft Orders</p>
          <h2>{statistics.draft}</h2>
          <span>Orders in draft</span>
        </div>

        <div className="po-stat-card">
          <div className="po-stat-icon">↗</div>
          <p>Submitted Orders</p>
          <h2>{statistics.submitted}</h2>
          <span>Orders submitted</span>
        </div>

        <div className="po-stat-card">
          <div className="po-stat-icon">✓</div>
          <p>Received Orders</p>
          <h2>{statistics.received}</h2>
          <span>Orders received</span>
        </div>

        <div className="po-stat-card po-amount-card">
          <div className="po-stat-icon">₹</div>
          <p>Total Purchase Amount</p>
          <h2>{formatAmount(statistics.totalAmount)}</h2>
          <span>Combined order value</span>
        </div>

      </section>

      {/* ORDER TABLE */}
      <section className="po-list-card">

        <div className="po-list-header">
          <div>
            <h2>All Purchase Orders</h2>
            <p>View and manage your purchase order records.</p>
          </div>

          <span className="po-record-count">
            {filteredOrders.length} Records
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="po-list-toolbar">

          <input
            type="search"
            placeholder="Search PO number or supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Submitted">Submitted</option>
            <option value="Partially_Received">Partially Received</option>
            <option value="Received">Received</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button
            className="po-refresh-btn"
            onClick={handleRefresh}
            disabled={loading}
          >
            ↻ Refresh
          </button>

        </div>

        {/* TABLE STATES */}
        {loading ? (
          <div className="po-empty">
            <h3>Loading Purchase Orders...</h3>
            <p>Please wait.</p>
          </div>
        ) : error ? (
          <div className="po-empty">
            <h3>Unable to Load Data</h3>
            <p>{error}</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="po-empty">
            <h3>No Purchase Orders Found</h3>
            <p>
              {orders.length === 0
                ? "No purchase orders are available."
                : "No records match your search or filter."}
            </p>
          </div>
        ) : (
          <div className="po-table-container">

            <table className="po-table">

              <thead>
                <tr>
                  <th>#</th>
                  <th>PO Number</th>
                  <th>PO Date</th>
                  <th>Supplier</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order, index) => {
                  const currentStatus = getOrderStatus(order);

                  return (
                    <tr key={order.poId}>
                      <td>{index + 1}</td>

                      <td>
                        <strong>{order.poNo || "-"}</strong>
                      </td>

                      <td>{formatDate(order.poDate)}</td>

                      <td>{order.supplierName || "-"}</td>

                      <td>
                        <strong>
                          {formatAmount(order.poTotalAmount)}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`po-status ${getStatusClass(currentStatus)}`}
                        >
                          {currentStatus.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td>
                        <div className="po-actions">

                          <button
                            className="po-view-btn"
                            onClick={() => onView?.(order.poId)}
                          >
                            View
                          </button>

                          <button
                            className="po-edit-btn"
                            onClick={() => onEdit?.(order.poId)}
                          >
                            Edit
                          </button>

                          <button
                            className="po-delete-btn"
                            onClick={() => handleDelete(order)}
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

        {!loading && !error && filteredOrders.length > 0 && (
          <div className="po-list-footer">
            Showing {filteredOrders.length} of {orders.length} Purchase Orders
          </div>
        )}

      </section>
    </div>
  );
}

export default PurchaseOrderList;
