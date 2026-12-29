import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Home,
  Pill,
  Package,
  ShoppingCart,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Bell,
  UserCircle,
} from "lucide-react";

import "../../styles/AdminDashboard.css";

import Medicines from "./Medicines";
import Inventory from "./Inventory";

import PurchaseOrder from "./purchaseOrder/PurchaseOrder";
import AutomaticPurchaseOrder from "./purchaseOrder/AutomaticPurchaseOrder";


import Receipt from "./receipt/Receipt";

import {
  menuItems,
  statistics,
  orders,
  lowStock,
  expiredMedicines,
  salesChartHeights,
  salesChartDates,
  categorySales,
  totalSales,
} from "../../data/adminDashboardData";

function AdminDashboard() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [selectedPage, setSelectedPage] = useState("Dashboard");

  const [poOpen, setPoOpen] = useState(
    pathname.startsWith("/admin/purchase-order")
  );

  const pageRoutes = {
    Dashboard: "/admin",
    Medicines: "/admin/medicines",
    Inventory: "/admin/inventory",
    "Purchase Orders": "/admin/purchase-order",
    "With Quotation": "/admin/purchase-order/quotation",
    "Without Quotation": "/admin/purchase-order/direct",
    "Automatic PO": "/admin/purchase-order/automatic",
    "PO List": "/admin/purchase-order/list",
    "Goods Receipt": "/admin/receipt",
  };

  const activePage =
    pathname === "/admin"
      ? selectedPage
      : Object.keys(pageRoutes).find(
          (page) => pageRoutes[page] === pathname
        ) || "Dashboard";

  const changePage = (page) => {
    setSelectedPage(page);
    navigate(pageRoutes[page] || "/admin");
  };

  const purchaseOrderPages = [
    "Purchase Orders",
    "With Quotation",
    "Without Quotation",
    "Automatic PO",
    "PO List",
  ];

  return (
    <div className="admin-layout">

      {/* LEFT SIDEBAR */}

      <aside className="admin-sidebar">

        <div className="admin-brand">

          <div className="admin-logo">✚</div>

          <div>
            <h2>MEDICARE</h2>

            <p>Better Health • Brighter Tomorrow</p>
          </div>

        </div>

        {/* SIDEBAR MENU */}

        <nav
          className="admin-navigation"
          aria-label="Admin navigation"
        >

          {/* DASHBOARD */}

          <button
            type="button"
            className={`menu-item ${
              activePage === "Dashboard" ? "active" : ""
            }`}
            onClick={() => changePage("Dashboard")}
          >
            <Home size={20} />

            Dashboard

          </button>

          {/* MEDICINES */}

          <button
            type="button"
            className={`menu-item ${
              activePage === "Medicines" ? "active" : ""
            }`}
            onClick={() => changePage("Medicines")}
          >
            <Pill size={20} />

            Medicines

          </button>

          {/* INVENTORY */}

          <button
            type="button"
            className={`menu-item ${
              activePage === "Inventory" ? "active" : ""
            }`}
            onClick={() => changePage("Inventory")}
          >
            <Package size={20} />

            Inventory

          </button>

          {/* PURCHASE ORDER DROPDOWN */}

          <button
            type="button"
            className={`menu-item ${
              purchaseOrderPages.includes(activePage)
                ? "active"
                : ""
            }`}
            aria-expanded={poOpen}
            onClick={() => setPoOpen(!poOpen)}
          >
            <ShoppingCart size={20} />

            Purchase Orders

            <span className="menu-arrow">
              {poOpen ? (
                <ChevronUp size={17} />
              ) : (
                <ChevronDown size={17} />
              )}
            </span>

          </button>

          {/* PURCHASE ORDER SUBMENU */}

          {poOpen && (

            <div className="po-submenu">

              <button
                type="button"
                className={`submenu-item ${
                  activePage === "With Quotation"
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  changePage("With Quotation")
                }
              >
                <span>●</span>

                With Quotation

              </button>

              <button
                type="button"
                className={`submenu-item ${
                  activePage === "Without Quotation"
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  changePage("Without Quotation")
                }
              >
                <span>●</span>

                Without Quotation

              </button>

              <button
                type="button"
                className={`submenu-item ${
                  activePage === "Automatic PO"
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  changePage("Automatic PO")
                }
              >
                <span>●</span>

                Automatic PO

              </button>

              <button
                type="button"
                className={`submenu-item ${
                  activePage === "PO List"
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  changePage("PO List")
                }
              >
                <span>●</span>

                PO List

              </button>

            </div>

          )}

          {/* GOODS RECEIPT */}

          <button
            type="button"
            className={`menu-item ${
              activePage === "Goods Receipt"
                ? "active"
                : ""
            }`}
            onClick={() =>
              changePage("Goods Receipt")
            }
          >
            <ClipboardList size={20} />

            Goods Receipt

          </button>

          {/* OTHER SIDEBAR MENU */}

          {menuItems
            .filter(
              (item) =>
                ![
                  "Dashboard",
                  "Medicines",
                  "Inventory",
                  "Purchase Orders",
                  "Goods Receipt",
                ].includes(item.name)
            )
            .map((item) => (

              <button
                type="button"
                key={item.name}
                className={
                  activePage === item.name
                    ? "menu-item active"
                    : "menu-item"
                }
                onClick={() =>
                  changePage(item.name)
                }
              >
                <span>{item.icon}</span>

                {item.name}

              </button>

            ))}

        </nav>

        {/* SIDEBAR FOOTER */}

        <div className="sidebar-footer">

          <p>© 2026 MEDICARE</p>

          <small>
            Medicine Retail Management System
          </small>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main
        className={`admin-main ${
          activePage === "Purchase Orders"
            ? "purchase-order-main"
            : ""
        }`}
      >

        {/* TOP HEADER */}

        {activePage !== "Purchase Orders" && (

          <header className="admin-header">

            <input
              type="search"
              placeholder="Search medicine, customer, order..."
              className="admin-search"
            />

            <div className="admin-profile">

              <button
                type="button"
                className="notification-button"
              >
                <Bell size={22} />

                <span>3</span>

              </button>

              <span className="profile-avatar">

                <UserCircle size={28} />

              </span>

              <div>

                <strong>Admin</strong>

                <small>Administrator</small>

              </div>

            </div>

          </header>

        )}

        {/* PAGE CONTENT */}

        {activePage === "Medicines" ? (

          <Medicines />

        ) : activePage === "Inventory" ? (

          <Inventory />

        ) : activePage === "Purchase Orders" ? (

          <PurchaseOrder key="purchase-order" initialPage="list" />

        ) : activePage === "With Quotation" ? (

          <PurchaseOrder key="with-quotation" initialPage="create" />

        ) : activePage === "Without Quotation" ? (

          <PurchaseOrder key="without-quotation" initialPage="direct" />

        ) : activePage === "Automatic PO" ? (

          <AutomaticPurchaseOrder />

        ) : activePage === "PO List" ? (

          <PurchaseOrder key="po-list" initialPage="list" />

        ) : activePage === "Goods Receipt" ? (

          <Receipt />

        ) : activePage === "Dashboard" ? (

          <>

            {/* WELCOME BANNER */}

            <section className="welcome-banner">

              <div>

                <h1>Good Morning, Admin 👋</h1>

                <p>
                  Here's what's happening with your
                  medicine store today.
                </p>

              </div>

              <div className="banner-medicine">

                💊 🧴 ✚

              </div>

            </section>

            {/* DASHBOARD STATISTICS */}

            <section className="statistics-grid">

              {statistics.map((item) => (

                <div
                  className={`stat-card ${item.color}`}
                  key={item.title}
                >

                  <div className="stat-heading">

                    <span className="stat-icon">

                      {item.icon}

                    </span>

                    <span>{item.title}</span>

                  </div>

                  <h2>{item.value}</h2>

                  <p>

                    ↗ {item.change} from last month

                  </p>

                </div>

              ))}

            </section>

            {/* SALES CHARTS */}

            <section className="charts-grid">

              <div className="dashboard-card sales-card">

                <div className="card-heading">

                  <h2>Sales Overview</h2>

                  <span>Last 7 Days</span>

                </div>

                <div className="sales-chart">

                  <div className="chart-values">

                    <span>50K</span>

                    <span>40K</span>

                    <span>30K</span>

                    <span>20K</span>

                    <span>10K</span>

                    <span>0</span>

                  </div>

                  <div className="chart-area">

                    <div className="chart-line">

                      {salesChartHeights.map(
                        (height, index) => (

                          <div
                            className="chart-point"
                            key={index}
                          >

                            <div
                              style={{
                                height: `${height}%`,
                              }}
                            />

                          </div>

                        )
                      )}

                    </div>

                    <div className="chart-dates">

                      {salesChartDates.map((day) => (

                        <span key={day}>

                          Oct {day}

                        </span>

                      ))}

                    </div>

                  </div>

                </div>

              </div>

              {/* CATEGORY SALES */}

              <div className="dashboard-card category-card">

                <h2>Sales by Category</h2>

                <div className="category-content">

                  <div className="donut-chart">

                    <div>

                      <strong>{totalSales}</strong>

                      <small>Total Sales</small>

                    </div>

                  </div>

                  <div className="category-list">

                    {categorySales.map(
                      ([name, value, color]) => (

                        <div key={name}>

                          <span className={color}></span>

                          {name}

                          <strong>{value}</strong>

                        </div>

                      )
                    )}

                  </div>

                </div>

              </div>

            </section>

            {/* DASHBOARD TABLES */}

            <section className="tables-grid">

              {/* RECENT ORDERS */}

              <div className="dashboard-card table-card">

                <h2>Recent Orders</h2>

                <div className="table-scroll">

                  <table>

                    <thead>

                      <tr>

                        <th>Order ID</th>

                        <th>Customer</th>

                        <th>Date</th>

                        <th>Amount</th>

                        <th>Status</th>

                      </tr>

                    </thead>

                    <tbody>

                      {orders.map((order) => (

                        <tr key={order[0]}>

                          {order.map((value, index) => (

                            <td key={index}>

                              {index === 4 ? (

                                <span
                                  className={`order-status ${value.toLowerCase()}`}
                                >

                                  {value}

                                </span>

                              ) : (

                                value

                              )}

                            </td>

                          ))}

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              </div>

              {/* LOW STOCK */}

              <div className="dashboard-card table-card">

                <h2>⚠ Low Stock Alerts</h2>

                <table>

                  <thead>

                    <tr>

                      <th>Medicine Name</th>

                      <th>Stock</th>

                      <th>Status</th>

                    </tr>

                  </thead>

                  <tbody>

                    {lowStock.map(([name, stock]) => (

                      <tr key={name}>

                        <td>{name}</td>

                        <td>{stock}</td>

                        <td>

                          <span className="stock-status">

                            Low Stock

                          </span>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

                <button
                  type="button"
                  className="review-auto-po-button"
                  onClick={() =>
                    changePage("Automatic PO")
                  }
                >

                  Review Automatic PO →

                </button>

              </div>

              {/* EXPIRED MEDICINES */}

              <div className="dashboard-card table-card">

                <h2>⚠ Expired Medicines</h2>

                <table>

                  <thead>

                    <tr>

                      <th>Medicine Name</th>

                      <th>Expiry Date</th>

                    </tr>

                  </thead>

                  <tbody>

                    {expiredMedicines.map(
                      ([name, date]) => (

                        <tr key={name}>

                          <td>{name}</td>

                          <td>

                            <span className="expired-status">

                              {date}

                            </span>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            </section>

            {/* FOOTER */}

            <footer className="dashboard-footer">

              MEDICARE © 2026 |
              Medicine Retail Management System

            </footer>

          </>

        ) : (

          <section className="dashboard-card">

            <h1>{activePage}</h1>

            <p>This page is not implemented yet.</p>

          </section>

        )}

      </main>

    </div>
  );
}

export default AdminDashboard;