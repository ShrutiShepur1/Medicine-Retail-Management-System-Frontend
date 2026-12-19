import { useState } from "react";

import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

import { money, formatDate } from "./PurchaseOrder";

import "../../../styles/purchaseOrder/PurchaseOrderList.css";

function PurchaseOrderList({
  orders = [],
  loading,
  onCreate,
  onView,
  onEdit,
  onDelete,
  onRefresh,
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const filtered = orders.filter((order) => {
    const text = [
      order.poNo,
      order.quotationNo,
      order.supplierName,
    ].join(" ").toLowerCase();

    return (
      text.includes(search.toLowerCase()) &&
      (status === "All" || order.status === status)
    );
  });

  const total = orders.reduce(
    (sum, order) =>
      sum + Number(order.poTotalAmount ?? 0),
    0
  );

  return (
    <div className="po-page po-list-page">

      <header className="po-heading">
        <div>
          <span className="po-eyebrow">
            MEDICARE / PROCUREMENT
          </span>
          <h1>Purchase Orders</h1>
          <p>Manage and track all purchase orders.</p>
        </div>

        <button className="po-primary-btn" onClick={onCreate}>
          <Plus size={20} />
          Create Purchase Order
        </button>
      </header>

      <div className="po-summary-grid">
        <div className="po-summary-card">
          <ClipboardList color="#24d6df" />
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div className="po-summary-card">
          <span>Draft Orders</span>
          <strong>
            {orders.filter((o) => o.status === "Draft").length}
          </strong>
        </div>

        <div className="po-summary-card">
          <span>Total Order Value</span>
          <strong>{money(total)}</strong>
        </div>
      </div>

      <section className="po-card">
        <h2>Purchase Order List</h2>

        <div className="po-list-toolbar">

          <div className="po-list-search">
            <Search size={18} />
            <input
              placeholder="Search purchase orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {[
              "All",
              "Draft",
              "Submitted",
              "Partially_Received",
              "Received",
              "Cancelled",
            ].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>

          <button
            className="po-btn"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        <div className="po-table-container">
          <table className="po-table">
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Quotation No.</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((order) => (
                <tr key={order.poId}>
                  <td>{order.poNo}</td>
                  <td>{order.quotationNo ?? "—"}</td>
                  <td>{formatDate(order.poDate)}</td>
                  <td>{order.supplierName}</td>
                  <td>{money(order.poTotalAmount)}</td>

                  <td>
                    <span className={
                      `po-status po-status-${order.status.toLowerCase()}`
                    }>
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <div className="po-icon-actions">

                      <button
                        className="po-icon-btn"
                        title="View"
                        aria-label="View purchase order"
                        onClick={() => onView(order)}
                      >
                        <Eye size={18} />
                      </button>

                      <button
                        className="po-icon-btn"
                        title="Edit"
                        aria-label="Edit purchase order"
                        disabled={order.status !== "Draft"}
                        onClick={() => onEdit(order)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="po-icon-btn po-delete-btn"
                        title="Delete"
                        aria-label="Delete purchase order"
                        disabled={order.status !== "Draft"}
                        onClick={() => onDelete(order)}
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && (
            <div className="po-empty">
              {loading
                ? "Loading orders..."
                : "No purchase orders found."}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}

export default PurchaseOrderList;