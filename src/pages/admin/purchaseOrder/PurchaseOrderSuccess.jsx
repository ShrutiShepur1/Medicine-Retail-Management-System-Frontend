
import React from "react";
import {
  CheckCircle,
  ShoppingCart,
  FileText,
  Package,
  ArrowLeft,
  LayoutDashboard,
} from "lucide-react";

import "../../../styles/purchaseOrder/PurchaseOrderSuccess.css";

function PurchaseOrderSuccess({
  purchaseOrder,
  onView,
  onBack,
  onCreateReceipt,
  onCreateNew,
}) {
  return (
    <div className="po-success-page">
      <div className="po-success-card">

        <div className="po-success-icon">
          <CheckCircle size={76} />
        </div>

        <span className="po-success-label">
          TRANSACTION COMPLETED
        </span>

        <h1>Purchase Order Successful!</h1>

        <p className="po-success-message">
          Your purchase order has been created successfully.
          You can view the order, create a goods receipt,
          or continue managing your purchase orders.
        </p>

        {purchaseOrder && (
          <div className="po-success-details">
            <div className="po-detail-item">
              <span>Purchase Order Number</span>
              <strong>{purchaseOrder.poNo || "N/A"}</strong>
            </div>

            <div className="po-detail-item">
              <span>Supplier Name</span>
              <strong>{purchaseOrder.supplierName || "N/A"}</strong>
            </div>

            <div className="po-detail-item">
              <span>Order Date</span>
              <strong>{purchaseOrder.poDate || "N/A"}</strong>
            </div>

            <div className="po-detail-item">
              <span>Total Amount</span>
              <strong>
                ₹{Number(
                  purchaseOrder.poTotalAmount ||
                  purchaseOrder.totalAmount ||
                  0
                ).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                })}
              </strong>
            </div>
          </div>
        )}

        <div className="po-success-actions">

          <button
            className="po-btn-view"
            onClick={onView}
          >
            <FileText size={18} />
            View Purchase Order
          </button>

          <button
            className="po-btn-receipt"
            onClick={onCreateReceipt}
          >
            <Package size={18} />
            Create Goods Receipt
          </button>

          <button
            className="po-btn-back"
            onClick={onBack}
          >
            <ArrowLeft size={18} />
            Back to Previous Page
          </button>

          <button
            className="po-btn-new"
            onClick={onCreateNew}
          >
            <ShoppingCart size={18} />
            Create New Order
          </button>

        </div>

        <div className="po-success-footer">
          <LayoutDashboard size={15} />
          <span>MEDICARE · Purchase Management System</span>
        </div>

      </div>
    </div>
  );
}

export default PurchaseOrderSuccess;
