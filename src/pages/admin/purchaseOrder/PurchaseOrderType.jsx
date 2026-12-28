import {
  FileText,
  ShoppingCart,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

import "../../../styles/purchaseOrder/PurchaseOrderType.css";

function PurchaseOrderType({
  onCancel,
  onQuotation,
  onDirect,
}) {
  return (
    <div className="po-type-container">

      {/* HEADER */}

      <div className="po-type-header">
        <div>
          <span className="po-type-brand">
            MEDICARE / PURCHASE MANAGEMENT
          </span>

          <h1>Create Purchase Order</h1>

          <p>
            Select your preferred purchase method to continue.
          </p>
        </div>

        <button
          type="button"
          className="po-type-back"
          onClick={onCancel}
        >
          <ArrowLeft size={18} />
          Back to Orders
        </button>
      </div>

      {/* PURCHASE OPTIONS */}

      <div className="po-type-grid">

        {/* WITH QUOTATION */}

        <div className="po-type-card">

          <div className="po-type-icon">
            <FileText size={32} />
          </div>

          <h2>With Quotation</h2>

          <p>
            Create a purchase order using an approved quotation.
          </p>

          <div className="po-type-features">

            <div>
              <CheckCircle size={17} />
              Search quotation
            </div>

            <div>
              <CheckCircle size={17} />
              Select quoted medicines
            </div>

            <div>
              <CheckCircle size={17} />
              Review and submit
            </div>

          </div>

          <button
            type="button"
            className="po-type-action"
            onClick={onQuotation}
          >
            Select Quotation
            <ArrowRight size={19} />
          </button>

        </div>

        {/* WITHOUT QUOTATION */}

        <div className="po-type-card">

          <div className="po-type-icon">
            <ShoppingCart size={32} />
          </div>

          <h2>Without Quotation</h2>

          <p>
            Create a direct purchase order without a quotation.
          </p>

          <div className="po-type-features">

            <div>
              <CheckCircle size={17} />
              Select supplier
            </div>

            <div>
              <CheckCircle size={17} />
              Add products directly
            </div>

            <div>
              <CheckCircle size={17} />
              Review and submit
            </div>

          </div>

          <button
            type="button"
            className="po-type-action"
            onClick={onDirect}
            disabled={!onDirect}
          >
            Add Products
            <ArrowRight size={19} />
          </button>

        </div>

      </div>

    </div>
  );
}

export default PurchaseOrderType;