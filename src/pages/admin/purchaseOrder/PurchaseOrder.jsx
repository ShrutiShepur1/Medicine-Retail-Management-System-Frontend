import { useState, useEffect } from "react";

import "../../../styles/purchaseOrder/PurchaseOrder.css";

import PurchaseOrderList from "./PurchaseOrderList";
import CreatePurchaseOrder from "./CreatePurchaseOrder";
import SelectPurchaseOrderMedicines from "./SelectPurchaseOrderMedicines";
import ReviewPurchaseOrder from "./ReviewPurchaseOrder";
import ViewPurchaseOrder from "./ViewPurchaseOrder";
import PurchaseOrderSuccess from "./PurchaseOrderSuccess";
import PurchaseOrderEdit from "./PurchaseOrderEdit";

import Receipt from "../receipt/Receipt";

import {
  savePurchaseOrder,
  getAllPurchaseOrders,
  getPurchaseOrderById,
  updatePurchaseOrder,
  deletePurchaseOrder,
} from "../../../api/purchaseOrderApi";

export const money = (value) =>
  Number(value ?? 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN")
    : "—";

export function calculateOrder(items) {
  const round = (n) => Number(n.toFixed(2));

  const details = items.map((item) => {
    const qty = Number(
      item.purchaseQty ?? item.qty ?? 0
    );

    const rate = Number(item.rate ?? 0);
    const gstPercent = Number(item.gstPercent ?? 0);
    const discountPercent = Number(
      item.discountPercent ?? 0
    );

    const grossAmount = round(qty * rate);

    const discountAmount = round(
      discountPercent > 0
        ? grossAmount * discountPercent / 100
        : Number(item.discountAmount ?? 0)
    );

    const taxableAmount = round(
      grossAmount - discountAmount
    );

    const taxAmount = round(
      taxableAmount * gstPercent / 100
    );

    return {
      quotationDetailId: item.quotationDetailId ?? null,
      productId: Number(item.productId),
      productName: item.productName,
      qty,
      freeQty: Number(item.freeQty ?? 0),
      rate,
      gstPercent,
      discountPercent,
      grossAmount,
      discountAmount,
      taxableAmount,
      taxAmount,
      amount: round(taxableAmount + taxAmount),
    };
  });

  const sum = (key) =>
    round(details.reduce((total, item) => total + item[key], 0));

  const poGrossAmount = sum("grossAmount");
  const poDiscountAmount = sum("discountAmount");
  const poTaxAmount = sum("taxAmount");

  const net = round(
    poGrossAmount - poDiscountAmount + poTaxAmount
  );

  const poRoundOff = round(Math.round(net) - net);

  return {
    details,
    poGrossAmount,
    poDiscountAmount,
    poTaxAmount,
    poRoundOff,
    poTotalAmount: round(net + poRoundOff),
  };
}

function formatOrder(order) {
  return {
    ...order,
    status: order.poStatus ?? order.status ?? "Draft",
    remarks: order.poRemarks ?? "",
    totalAmount: order.poTotalAmount ?? 0,
    medicines: (order.details ?? order.medicines ?? []).map(
      (item) => ({
        ...item,
        purchaseQty: item.qty ?? item.purchaseQty,
      })
    ),
    termsAndConditions: order.termsAndConditions ?? [],
  };
}

function PurchaseOrder() {
  const [page, setPage] = useState("list");
  const [orders, setOrders] = useState([]);
  const [quotation, setQuotation] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const showError = (err) => {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Something went wrong."
    );
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllPurchaseOrders();

      const data = Array.isArray(response)
        ? response
        : response?.value;

      if (!Array.isArray(data)) {
        throw new Error("Invalid order list response.");
      }

      setOrders(data.map(formatOrder));
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const backToList = () => {
    setError("");
    setPage("list");
    loadOrders();
  };

  const createOrder = () => {
    setError("");
    setQuotation(null);
    setMedicines([]);
    setSelectedOrder(null);
    setPage("create");
  };

  const quotationNext = (data) => {
    setQuotation(data);
    setMedicines([]);
    setPage("medicines");
  };

  const medicineNext = (items) => {
    setMedicines(items);
    setPage("review");
  };

  const validateItems = (items) => {
    if (!items?.length) {
      throw new Error("Select at least one medicine.");
    }

    items.forEach((item) => {
      const qty = Number(item.purchaseQty ?? item.qty);

      if (!Number.isSafeInteger(Number(item.productId)) ||
          Number(item.productId) <= 0) {
        throw new Error("Invalid product ID.");
      }

      if (!Number.isFinite(qty) || qty <= 0) {
        throw new Error("Invalid medicine quantity.");
      }

      if (
        item.remainingQty != null &&
        qty > Number(item.remainingQty)
      ) {
        throw new Error(
          `Quantity exceeds remaining quantity: ${item.productName}`
        );
      }
    });
  };

  const submitOrder = async (data) => {
    if (saving) return;

    try {
      setSaving(true);
      setError("");

      validateItems(medicines);

      const payload = {
        ...data,
        quotationId: quotation.quotationId,
        quotationNo: quotation.quotationNo,
        supplierId: Number(quotation.distributorId),
        supplierName: quotation.distributor,
        retailerId: Number(quotation.retailerId),
        ...calculateOrder(medicines),
      };

      const response = await savePurchaseOrder(payload);

      if (!response?.poId) {
        throw new Error("Invalid save response.");
      }

      setSelectedOrder(formatOrder(response));
      setPage("success");
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const openOrder = async (order, nextPage) => {
    try {
      setLoading(true);
      setError("");

      const id =
        typeof order === "object" ? order.poId : order;

      const response = await getPurchaseOrderById(id);

      setSelectedOrder(formatOrder(response));
      setPage(nextPage);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  const updateOrder = async (data) => {
    if (saving) return;

    try {
      setSaving(true);
      setError("");

      validateItems(data.medicines);

      const payload = {
        poNo: selectedOrder.poNo,
        poDate: selectedOrder.poDate,
        supplierId: selectedOrder.supplierId,
        supplierName: selectedOrder.supplierName,
        quotationId: selectedOrder.quotationId,
        quotationNo: selectedOrder.quotationNo,
        retailerId: selectedOrder.retailerId,
        poRemarks: data.poRemarks,
        termsAndConditions: data.termsAndConditions,
        ...calculateOrder(data.medicines),
      };

      const response = await updatePurchaseOrder(
        selectedOrder.poId,
        payload
      );

      setSelectedOrder(formatOrder(response));
      setPage("view");
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const removeOrder = async (order) => {
    if (!window.confirm("Delete this purchase order?")) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      await deletePurchaseOrder(order.poId);
      setPage("list");
      await loadOrders();
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="purchase-order-container">

      {error && (
        <div className="po-alert po-alert-error">
          {error}
        </div>
      )}

      {loading && (
        <div className="po-alert">
          Loading purchase orders...
        </div>
      )}

      {page === "list" && (
        <PurchaseOrderList
          orders={orders}
          loading={loading}
          onCreate={createOrder}
          onRefresh={loadOrders}
          onView={(order) => openOrder(order, "view")}
          onEdit={(order) => openOrder(order, "edit")}
          onDelete={removeOrder}
        />
      )}

      {page === "create" && (
        <CreatePurchaseOrder
          initialQuotation={quotation}
          onNext={quotationNext}
          onCancel={backToList}
        />
      )}

      {page === "medicines" && (
        <SelectPurchaseOrderMedicines
          quotation={quotation}
          medicines={quotation?.medicines ?? []}
          selectedMedicines={medicines}
          onBack={() => setPage("create")}
          onNext={medicineNext}
        />
      )}

      {page === "review" && (
        <ReviewPurchaseOrder
          quotation={quotation}
          selectedMedicines={medicines}
          saving={saving}
          onBack={() => setPage("medicines")}
          onSubmit={submitOrder}
        />
      )}

      {page === "success" && selectedOrder && (
        <PurchaseOrderSuccess
          purchaseOrder={selectedOrder}
          onBack={backToList}
          onCreateNew={createOrder}
          onView={() => setPage("view")}
          onCreateReceipt={() => setPage("receipt")}
        />
      )}

      {page === "view" && selectedOrder && (
        <ViewPurchaseOrder
          purchaseOrder={selectedOrder}
          onBack={backToList}
          onEdit={() => setPage("edit")}
        />
      )}

      {page === "edit" && selectedOrder && (
        <PurchaseOrderEdit
          purchaseOrder={selectedOrder}
          saving={saving}
          onBack={() => setPage("view")}
          onUpdate={updateOrder}
        />
      )}

      {page === "receipt" && selectedOrder && (
        <Receipt
          purchaseOrder={selectedOrder}
          onBack={() => setPage("success")}
        />
      )}

    </main>
  );
}

export default PurchaseOrder;