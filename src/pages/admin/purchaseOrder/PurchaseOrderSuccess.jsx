import {
  CheckCircle,
  Eye,
  Plus,
  ArrowLeft,
  Receipt,
} from "lucide-react";

import { money } from "./PurchaseOrder";

import "../../../styles/purchaseOrder/PurchaseOrderSuccess.css";

function PurchaseOrderSuccess({
  purchaseOrder,
  onView,
  onBack,
  onCreateNew,
  onCreateReceipt,
}) {
  const canReceive = [
    "Submitted",
    "Partially_Received",
  ].includes(purchaseOrder.status);

  return (
    <div className="po-page po-success-page">

      <section className="po-card po-success-card">

        <div className="po-success-icon">
          <CheckCircle size={58} />
        </div>

        <h1>Purchase Order Saved!</h1>

        <p>
          Your purchase order has been saved successfully.
        </p>

        <div className="po-success-details">

          <div className="po-total-row">
            <span>PO Number</span>
            <strong>{purchaseOrder.poNo}</strong>
          </div>

          <div className="po-total-row">
            <span>Supplier</span>
            <strong>{purchaseOrder.supplierName}</strong>
          </div>

          <div className="po-total-row">
            <span>Status</span>
            <strong>{purchaseOrder.status}</strong>
          </div>

          <div className="po-total-row po-grand-total">
            <span>Total Amount</span>
            <strong>
              {money(purchaseOrder.poTotalAmount)}
            </strong>
          </div>

        </div>

        <div className="po-success-actions">

          <button className="po-primary-btn" onClick={onView}>
            <Eye size={18} />
            View Purchase Order
          </button>

          <button
            className="po-btn"
            onClick={onCreateReceipt}
            disabled={!canReceive}
          >
            <Receipt size={18} />
            Create Receipt
          </button>

          {!canReceive && (
            <small>
              Receipt is available after the order is submitted.
            </small>
          )}

          <button className="po-btn" onClick={onCreateNew}>
            <Plus size={18} />
            Create New Order
          </button>

          <button className="po-back-btn" onClick={onBack}>
            <ArrowLeft size={18} />
            Back to List
          </button>

        </div>

      </section>

    </div>
  );
}

export default PurchaseOrderSuccess;