import { useState, useEffect } from "react";

import "../../../styles/purchaseOrder/PurchaseOrder.css";

import PurchaseOrderType from "./PurchaseOrderType";
import DirectPurchaseOrder from "./DirectPurchaseOrder";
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
  saveDirectPurchaseOrder,
  getAllPurchaseOrders,
  getPurchaseOrderById,
  updatePurchaseOrder,
  deletePurchaseOrder,
} from "../../../api/purchaseOrderApi";

// MONEY FORMAT

export const money = (value) =>
  Number(value ?? 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

// DATE FORMAT

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN")
    : "—";

// EXISTING PURCHASE ORDER CALCULATION

export function calculateOrder(items) {
  const round = (n) => Number(n.toFixed(2));

  const details = items.map((item) => {
    const qty = Number(item.purchaseQty ?? item.qty ?? 0);

    const rate = Number(item.rate ?? 0);

    const gstPercent = Number(item.gstPercent ?? 0);

    const discountPercent = Number(item.discountPercent ?? 0);

    const grossAmount = round(qty * rate);

    const discountAmount = round(
      discountPercent > 0
        ? (grossAmount * discountPercent) / 100
        : Number(item.discountAmount ?? 0)
    );

    const taxableAmount = round(
      grossAmount - discountAmount
    );

    const taxAmount = round(
      (taxableAmount * gstPercent) / 100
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
    round(
      details.reduce(
        (total, item) => total + item[key],
        0
      )
    );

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

// FORMAT PURCHASE ORDER RESPONSE

function formatOrder(order) {
  return {
    ...order,

    status: order.poStatus ?? order.status ?? "Draft",

    remarks: order.poRemarks ?? "",

    totalAmount: order.poTotalAmount ?? 0,

    medicines: (
      order.details ??
      order.medicines ??
      []
    ).map((item) => ({
      ...item,
      purchaseQty: item.qty ?? item.purchaseQty,
    })),

    termsAndConditions: order.termsAndConditions ?? [],
  };
}

// MAIN COMPONENT

function PurchaseOrder({ initialPage = "list" }) {
  const [page, setPage] = useState(initialPage);

  const [orders, setOrders] = useState([]);

  const [quotation, setQuotation] = useState(null);

  const [medicines, setMedicines] = useState([]);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [loading, setLoading] = useState(false);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  // ERROR HANDLING

  const showError = (err) => {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Something went wrong."
    );
  };

  // LOAD PURCHASE ORDERS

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

  // BACK TO LIST

  const backToList = () => {
    setError("");
    setPage("list");
    loadOrders();
  };

  // CREATE PURCHASE ORDER

  const createOrder = () => {
    setError("");
    setQuotation(null);
    setMedicines([]);
    setSelectedOrder(null);
    setPage("type");
  };

  // BACK TO PO TYPE

  const backToType = () => {
    setError("");
    setQuotation(null);
    setMedicines([]);
    setPage("type");
  };

  // WITHOUT QUOTATION FLOW

  const directNext = (supplier, items) => {
    setQuotation({
      purchaseMode: "DIRECT",

      quotationId: null,
      quotationNo: null,

      distributorId: supplier.supplierId,

      distributor: supplier.supplierName,
    });

    setMedicines(items);
    setError("");
    setPage("review");
  };

  // WITH QUOTATION FLOW

  const quotationNext = async (data) => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllPurchaseOrders();

      const savedOrders = Array.isArray(response)
        ? response
        : response?.value;

      if (!Array.isArray(savedOrders)) {
        throw new Error("Invalid order list response.");
      }

      const matchingOrders = savedOrders
        .filter(
          (order) =>
            String(order.quotationId) ===
              String(data.quotationId) &&
            [
              "Submitted",
              "Partially_Received",
              "Received",
            ].includes(order.poStatus ?? order.status)
        )
        .sort(
          (a, b) => Number(a.poId) - Number(b.poId)
        );

      const updatedMedicines = (data.medicines ?? []).map(
        (item) => {
          const originalQuotedQty = Number(
            item.originalQuotedQty ?? item.quotedQty
          );

          if (
            !Number.isFinite(originalQuotedQty) ||
            originalQuotedQty < 0 ||
            item.quotationDetailId == null
          ) {
            throw new Error(
              "Invalid quotation medicine quantity or ID."
            );
          }

          let totalOrderedQty = 0;
          let latestOrderedQty = 0;

          for (const order of matchingOrders) {
            const orderDetails =
              order.details ?? order.medicines ?? [];

            const matchingDetails = orderDetails.filter(
              (detail) =>
                String(detail.quotationDetailId) ===
                String(item.quotationDetailId)
            );

            if (matchingDetails.length > 0) {
              latestOrderedQty = matchingDetails.reduce(
                (total, detail) =>
                  total +
                  Number(
                    detail.qty ??
                    detail.purchaseQty ??
                    0
                  ),
                0
              );

              totalOrderedQty += latestOrderedQty;
            }
          }

          const remainingQty = Math.max(
            0,
            originalQuotedQty - totalOrderedQty
          );

          const quotedQty = Math.max(
            0,
            originalQuotedQty -
              totalOrderedQty +
              latestOrderedQty
          );

          return {
            ...item,
            originalQuotedQty,
            quotedQty,
            alreadyOrderedQty: latestOrderedQty,
            remainingQty,
          };
        }
      );

      setQuotation({
        ...data,
        purchaseMode: "QUOTATION",
        medicines: updatedMedicines,
      });

      setMedicines([]);
      setPage("medicines");
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  // SELECT MEDICINES

  const medicineNext = (items) => {
    setMedicines(items);
    setPage("review");
  };

  // VALIDATE MEDICINES

  const validateItems = (items, isDirect = false) => {
    if (!items?.length) {
      throw new Error("Select at least one medicine.");
    }

    items.forEach((item) => {
      const qty = Number(item.purchaseQty ?? item.qty);

      const productId = Number(item.productId);

      if (
        !Number.isSafeInteger(productId) ||
        productId <= 0
      ) {
        throw new Error("Invalid product ID.");
      }

      if (!Number.isSafeInteger(qty) || qty <= 0) {
        throw new Error("Invalid medicine quantity.");
      }

      // Check remaining quantity only for quotation

      if (
        !isDirect &&
        item.remainingQty != null &&
        qty > Number(item.remainingQty)
      ) {
        throw new Error(
          `Quantity exceeds remaining quantity: ${item.productName}`
        );
      }
    });
  };

  // SAVE PURCHASE ORDER

  const submitOrder = async (data) => {
    if (saving) return;

    try {
      setSaving(true);
      setError("");

      if (!quotation) {
        throw new Error("Select purchase order type.");
      }

      const isDirect =
        quotation.purchaseMode === "DIRECT";

      validateItems(medicines, isDirect);

      const supplierId = Number(quotation.distributorId);

      if (
        !Number.isSafeInteger(supplierId) ||
        supplierId <= 0
      ) {
        throw new Error("Select a valid distributor.");
      }

      let response;

      // ==============================
      // WITHOUT QUOTATION
      // ==============================

      if (isDirect) {
        const directPayload = {
          poNo: data.poNo,

          poDate: data.poDate,

          quotationId: null,

          quotationNo: null,

          supplierId,

          poStatus: "Submitted",

          poRemarks: data.poRemarks ?? "",

          createdBy: data.createdBy ?? null,

          termsAndConditions:
            data.termsAndConditions ?? [],

          details: medicines.map((item) => ({
            productId: Number(item.productId),

            qty: Number(
              item.purchaseQty ?? item.qty
            ),
          })),
        };

        // Direct API
        // No quotation validation

        response = await saveDirectPurchaseOrder(
          directPayload
        );
      }

      // ==============================
      // WITH QUOTATION
      // ==============================

      else {
        const quotationId = Number(quotation.quotationId);

        if (
          !Number.isSafeInteger(quotationId) ||
          quotationId <= 0
        ) {
          throw new Error("Quotation ID is required.");
        }

        if (!String(quotation.quotationNo ?? "").trim()) {
          throw new Error("Quotation number is required.");
        }

        // Quotation detail validation

        medicines.forEach((item) => {
          const detailId = Number(item.quotationDetailId);

          if (
            !Number.isSafeInteger(detailId) ||
            detailId <= 0
          ) {
            throw new Error(
              "Quotation detail ID is required."
            );
          }
        });

        const payload = {
          ...data,

          quotationId,

          quotationNo: quotation.quotationNo,

          supplierId,

          supplierName: quotation.distributor,

          retailerId:
            quotation.retailerId == null
              ? null
              : Number(quotation.retailerId),

          ...calculateOrder(medicines),

          poStatus: "Submitted",
        };

        // Existing quotation API

        response = await savePurchaseOrder(payload);
      }

      // SUCCESS RESPONSE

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

  // VIEW PURCHASE ORDER

  const openOrder = async (order, nextPage) => {
    try {
      setLoading(true);
      setError("");

      const id =
        typeof order === "object"
          ? order.poId
          : order;

      const response = await getPurchaseOrderById(id);

      setSelectedOrder(formatOrder(response));

      setPage(nextPage);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  // UPDATE PURCHASE ORDER - EXISTING FLOW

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

  // DELETE PURCHASE ORDER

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

  // USER INTERFACE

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

      {/* PURCHASE ORDER LIST */}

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

      {/* PURCHASE ORDER TYPE */}

      {page === "type" && (
        <PurchaseOrderType
          onCancel={backToList}
          onQuotation={() => setPage("create")}
          onDirect={() => setPage("direct")}
        />
      )}

      {/* WITHOUT QUOTATION */}

      {page === "direct" && (
        <DirectPurchaseOrder
          initialSupplierId={quotation?.distributorId}
          initialItems={medicines}
          onBack={backToType}
          onNext={directNext}
        />
      )}

      {/* WITH QUOTATION */}

      {page === "create" && (
        <CreatePurchaseOrder
          initialQuotation={quotation}
          onNext={quotationNext}
          onCancel={backToType}
        />
      )}

      {/* SELECT MEDICINES */}

      {page === "medicines" && (
        <SelectPurchaseOrderMedicines
          quotation={quotation}
          medicines={quotation?.medicines ?? []}
          selectedMedicines={medicines}
          onBack={() => setPage("create")}
          onNext={medicineNext}
        />
      )}

      {/* REVIEW PURCHASE ORDER */}

      {page === "review" && (
        <ReviewPurchaseOrder
          quotation={quotation}
          selectedMedicines={medicines}
          saving={saving}
          onBack={() => {
            setError("");

            setPage(
              quotation?.purchaseMode === "DIRECT"
                ? "direct"
                : "medicines"
            );
          }}
          onSubmit={submitOrder}
        />
      )}

      {/* PURCHASE ORDER SUCCESS */}

      {page === "success" && selectedOrder && (
        <PurchaseOrderSuccess
          purchaseOrder={selectedOrder}
          onBack={backToList}
          onCreateNew={createOrder}
          onView={() => setPage("view")}
          onCreateReceipt={() => setPage("receipt")}
        />
      )}

      {/* VIEW PURCHASE ORDER */}

      {page === "view" && selectedOrder && (
        <ViewPurchaseOrder
          purchaseOrder={selectedOrder}
          onBack={backToList}
          onEdit={() => setPage("edit")}
        />
      )}

      {/* EDIT PURCHASE ORDER */}

      {page === "edit" && selectedOrder && (
        <PurchaseOrderEdit
          purchaseOrder={selectedOrder}
          saving={saving}
          onBack={() => setPage("view")}
          onUpdate={updateOrder}
        />
      )}

      {/* GOODS RECEIPT */}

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