
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Orders.css";

const initialOrders = [
  {
    id: 1,
    requestNo: "REQ20261208001",
    distributor: "ABC Medical Distributors",
    date: "08 Dec 2026",
    items: 3,
    amount: 4500,
    status: "Quotation Received",
  },
  {
    id: 2,
    requestNo: "REQ20261208002",
    distributor: "XYZ Pharma Distributors",
    date: "08 Dec 2026",
    items: 2,
    amount: 2800,
    status: "Pending",
  },
  {
    id: 3,
    requestNo: "REQ20261207001",
    distributor: "MediCare Distributors",
    date: "07 Dec 2026",
    items: 5,
    amount: 7200,
    status: "Accepted",
  },
  {
    id: 4,
    requestNo: "REQ20261206001",
    distributor: "ABC Medical Distributors",
    date: "06 Dec 2026",
    items: 4,
    amount: 5600,
    status: "Rejected",
  },
];

function Orders() {
  const [orders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const navigate = useNavigate();

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.requestNo.toLowerCase().includes(search.toLowerCase()) ||
      order.distributor.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (o) => o.status === "Pending"
  ).length;
  const receivedOrders = orders.filter(
    (o) => o.status === "Quotation Received"
  ).length;
  const acceptedOrders = orders.filter(
    (o) => o.status === "Accepted"
  ).length;

  const createRequest = () => {
    navigate("/retailer/quotation/create");
  };

  return (
    <div className="retailer-orders">

      <div className="orders-header">
        <div>
          <h1>Orders Management</h1>
          <p>Manage your quotation requests and distributor responses.</p>
        </div>

        <button className="create-btn" onClick={createRequest}>
          + Create Quotation Request
        </button>
      </div>

      <div className="orders-stats">
        <div className="stat-card">
          <span>Total Requests</span>
          <h2>{totalOrders}</h2>
        </div>

        <div className="stat-card">
          <span>Pending Requests</span>
          <h2>{pendingOrders}</h2>
        </div>

        <div className="stat-card">
          <span>Quotations Received</span>
          <h2>{receivedOrders}</h2>
        </div>

        <div className="stat-card">
          <span>Accepted</span>
          <h2>{acceptedOrders}</h2>
        </div>
      </div>

      <div className="orders-table-card">

        <div className="table-heading">
          <h2>My Quotation Requests</h2>

          <input
            type="text"
            placeholder="Search request or distributor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-buttons">
          {[
            "All",
            "Pending",
            "Quotation Received",
            "Accepted",
            "Rejected",
          ].map((status) => (
            <button
              key={status}
              className={filter === status ? "active-filter" : ""}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Request No.</th>
                <th>Distributor</th>
                <th>Request Date</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.requestNo}</td>
                    <td>{order.distributor}</td>
                    <td>{order.date}</td>
                    <td>{order.items}</td>
                    <td>₹{order.amount.toLocaleString("en-IN")}</td>
                    <td>
                      <span
                        className={`status ${order.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="view-btn"
                        onClick={() =>
                          navigate(`/retailer/quotations/${order.id}`)
                        }
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

export default Orders;
