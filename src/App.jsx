import {
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import AdminRoute from "./components/AdminRoute.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import ForgotPassword from "./pages/admin/ForgotPassword.jsx";
import Login from "./pages/admin/login.jsx";
import Registration from "./pages/admin/registration.jsx";

import PurchaseOrder from "./pages/admin/purchaseOrder/PurchaseOrder.jsx";
import Orders from "./pages/retailer/Orders.jsx";
import Receipt from "./pages/admin/receipt/Receipt";

import "./App.css";

function AppLayout() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <>
      {!isAdminRoute && (
        <nav
          className="app-navigation"
          aria-label="Main navigation"
        >
          <Link to="/admin">Dashboard</Link>

          <Link to="/admin/medicines">
            Medicines
          </Link>

          <Link to="/admin/inventory">
            Inventory
          </Link>

          <Link to="/purchase-order">
            Purchase Orders
          </Link>

          <Link to="/admin/purchase-order/automatic">
            Automatic PO
          </Link>

          <Link to="/retailer/orders">
            Retailer Orders
          </Link>

          <Link to="/retailer/quotation/create">
            Create Quotation
          </Link>

          <Link to="/retailer/quotations">
            Quotation List
          </Link>

          <Link to="/receipt">
            Goods Receipt
          </Link>
        </nav>
      )}

      <Outlet />
    </>
  );
}

function UnavailablePage({ title }) {
  return (
    <main className="unavailable-page">
      <h1>{title}</h1>

      <p>This page is not implemented yet.</p>

      <Link to="/retailer/orders">
        Return to orders
      </Link>
    </main>
  );
}

function App() {
  return (
    <Routes>

      {/* Default Page */}

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Authentication */}

      <Route path="/login" element={<Login />} />

      <Route
        path="/register"
        element={<Registration />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/receipt"
        element={<Receipt />}
      />

      {/* Main Layout */}

      <Route element={<AppLayout />}>

        {/* Admin Routes */}

        <Route element={<AdminRoute />}>

          <Route
            path="/admin"
            element={<AdminDashboard key="dashboard" />}
          />

          <Route
            path="/admin/medicines"
            element={<AdminDashboard key="medicines" />}
          />

          <Route
            path="/admin/inventory"
            element={<AdminDashboard key="inventory" />}
          />

          <Route
            path="/admin/purchase-order"
            element={<AdminDashboard key="purchase-order" />}
          />

          <Route
            path="/admin/purchase-order/quotation"
            element={<AdminDashboard key="quotation-po" />}
          />

          <Route
            path="/admin/purchase-order/direct"
            element={<AdminDashboard key="direct-po" />}
          />

          <Route
            path="/admin/purchase-order/automatic"
            element={<AdminDashboard key="automatic-po" />}
          />

          <Route
            path="/admin/purchase-order/list"
            element={<AdminDashboard key="po-list" />}
          />

          <Route
            path="/admin/receipt"
            element={<AdminDashboard key="receipt" />}
          />

        </Route>

        {/* Existing Purchase Order */}

        <Route
          path="/purchase-order"
          element={<PurchaseOrder />}
        />

        {/* Retailer Routes */}

        <Route
          path="/retailer/orders"
          element={<Orders />}
        />

        <Route
          path="/retailer/quotation/create"
          element={
            <UnavailablePage title="Create quotation" />
          }
        />

        <Route
          path="/retailer/quotations"
          element={
            <UnavailablePage title="Quotations" />
          }
        />

        <Route
          path="/retailer/quotations/:quotationId"
          element={
            <UnavailablePage title="Quotation details" />
          }
        />

        <Route
          path="/retailer/quotation-preview/:quotationId"
          element={
            <UnavailablePage title="Quotation preview" />
          }
        />

        {/* Other Roles */}

        <Route
          path="/pharmacist"
          element={
            <UnavailablePage title="Pharmacist dashboard" />
          }
        />

        <Route
          path="/customer"
          element={
            <UnavailablePage title="Customer dashboard" />
          }
        />

      </Route>

      {/* Invalid URL */}

      <Route
        path="*"
        element={
          <Navigate to="/purchase-order" replace />
        }
      />

    </Routes>
  );
}

export default App;