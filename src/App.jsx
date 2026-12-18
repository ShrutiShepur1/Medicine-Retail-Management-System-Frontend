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
        <nav className="app-navigation" aria-label="Main navigation">
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/medicines">Medicines</Link>
          <Link to="/purchase-order">Purchase orders</Link>
          <Link to="/retailer/orders">Retailer orders</Link>
          <Link to="/retailer/quotation/create">Create quotation</Link>
          <Link to="/retailer/quotations">Quotation list</Link>
          <Link to="/receipt">Goods Receipt</Link>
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
      <Link to="/retailer/orders">Return to orders</Link>
    </main>
  );
}

function App() {
  return (
    <Routes>
      {/* Default page */}
      <Route
        path="/"
        element={<Navigate to="/purchase-order" replace />}
      />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Registration />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/receipt" element={<Receipt />} />

      {/* Main layout */}
      <Route element={<AppLayout />}>
        {/* Admin */}
        <Route element={<AdminRoute />}>
          <Route
            path="/admin"
            element={<AdminDashboard key="admin-dashboard" />}
          />
          <Route
            path="/admin/medicines"
            element={<AdminDashboard key="admin-medicines" />}
          />
        </Route>

        {/* Purchase Order */}
        <Route
          path="/purchase-order"
          element={<PurchaseOrder />}
        />

        {/* Retailer */}
        <Route path="/retailer/orders" element={<Orders />} />

        <Route
          path="/retailer/quotation/create"
          element={<UnavailablePage title="Create quotation" />}
        />

        <Route
          path="/retailer/quotations"
          element={<UnavailablePage title="Quotations" />}
        />

        <Route
          path="/retailer/quotations/:quotationId"
          element={<UnavailablePage title="Quotation details" />}
        />

        <Route
          path="/retailer/quotation-preview/:quotationId"
          element={<UnavailablePage title="Quotation preview" />}
        />

        {/* Other roles */}
        <Route
          path="/pharmacist"
          element={<UnavailablePage title="Pharmacist dashboard" />}
        />

        <Route
          path="/customer"
          element={<UnavailablePage title="Customer dashboard" />}
        />
      </Route>

      {/* Invalid URL */}
      <Route
        path="*"
        element={<Navigate to="/purchase-order" replace />}
      />
    </Routes>
  );
}

export default App;
