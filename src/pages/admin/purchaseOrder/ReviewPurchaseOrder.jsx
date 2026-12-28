import { useState } from "react";
import {
  ArrowLeft,
  ClipboardCheck,
  Save,
} from "lucide-react";

import {
  calculateOrder,
  money,
} from "./PurchaseOrder";

import "../../../styles/purchaseOrder/ReviewPurchaseOrder.css";

function ReviewPurchaseOrder({
  quotation,
  selectedMedicines = [],
  saving,
  onBack,
  onSubmit,
}) {
  const [poNo] = useState(() => `PO-${Date.now()}`);

  const [remarks, setRemarks] = useState("");
  const [directTerms, setDirectTerms] = useState("");

  const isDirect = quotation?.purchaseMode === "DIRECT";

  const totals = calculateOrder(selectedMedicines);

  // TERMS AND CONDITIONS

  const terms = (
    isDirect
      ? directTerms
          .split("\n")
          .map((term) => term.trim())
          .filter(Boolean)
      : quotation?.termsAndConditions ?? []
  )
    .map((term, index) => ({
      tcNo: index + 1,

      tcDescription:
        typeof term === "string"
          ? term
          : term.tcDescription ??
            term.termDescription ??
            "",
    }))
    .filter((term) => term.tcDescription);

  // SUBMIT PURCHASE ORDER

  const submit = () => {
    if (saving || !selectedMedicines.length) {
      return;
    }

    const now = new Date();

    const localDate = new Date(
      now.getTime() -
        now.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 19);

    onSubmit({
      poNo,
      poDate: localDate,

      quotationId: isDirect
        ? null
        : quotation?.quotationId,

      quotationNo: isDirect
        ? null
        : quotation?.quotationNo,

      poStatus: "Submitted",

      poRemarks: remarks,

      termsAndConditions: terms,
    });
  };

  return (
    <div className="po-page po-review-page">

      {/* PAGE HEADER */}

      <header className="po-heading">
        <div>
          <h1>Review Purchase Order</h1>

          <p>
            Verify purchase order details before saving.
          </p>
        </div>

        <button
          type="button"
          className="po-back-btn"
          disabled={saving}
          onClick={onBack}
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </header>

      {/* ORDER INFORMATION */}

      <section className="po-card">
        <h2>
          <ClipboardCheck />
          Order Information
        </h2>

        <div className="po-form-grid">

          <div className="po-field">
            <label>PO Number</label>
            <input readOnly value={poNo} />
          </div>

          <div className="po-field">
            <label>Purchase Type</label>
            <input
              readOnly
              value={
                isDirect
                  ? "Without Quotation"
                  : "With Quotation"
              }
            />
          </div>

          <div className="po-field">
            <label>Supplier Name</label>
            <input
              readOnly
              value={quotation?.distributor ?? ""}
            />
          </div>

          <div className="po-field">
            <label>Supplier ID</label>
            <input
              readOnly
              value={quotation?.distributorId ?? ""}
            />
          </div>

          {!isDirect && (
            <>
              <div className="po-field">
                <label>Quotation Number</label>
                <input
                  readOnly
                  value={quotation?.quotationNo ?? ""}
                />
              </div>

              <div className="po-field">
                <label>Retailer</label>
                <input
                  readOnly
                  value={quotation?.retailer ?? ""}
                />
              </div>
            </>
          )}

        </div>
      </section>

      {/* SELECTED PRODUCTS */}

      <section className="po-card">
        <h2>Selected Products</h2>

        <div className="po-table-container">

          <table className="po-table">

            <thead>
              <tr>
                <th>Medicine</th>
                <th>Quantity</th>
                <th>Free Qty</th>
                <th>Rate</th>
                <th>Discount</th>
                <th>GST</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {totals.details.map((item) => (
                <tr
                  key={
                    item.quotationDetailId ??
                    item.productId
                  }
                >
                  <td>{item.productName}</td>
                  <td>{item.qty}</td>
                  <td>{item.freeQty}</td>
                  <td>{money(item.rate)}</td>
                  <td>{money(item.discountAmount)}</td>
                  <td>{money(item.taxAmount)}</td>
                  <td>{money(item.amount)}</td>
                </tr>
              ))}

              {totals.details.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    No products selected.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </section>

      <div className="po-review-grid">

        {/* REMARKS AND TERMS */}

        <section className="po-card">
          <h2>Remarks & Terms</h2>

          <div className="po-field">
            <label htmlFor="poRemarks">
              Remarks
            </label>

            <textarea
              id="poRemarks"
              value={remarks}
              disabled={saving}
              placeholder="Enter additional remarks..."
              onChange={(e) =>
                setRemarks(e.target.value)
              }
            />
          </div>

          {isDirect ? (
            <div className="po-field">
              <label htmlFor="directTerms">
                Terms and Conditions
              </label>

              <textarea
                id="directTerms"
                value={directTerms}
                disabled={saving}
                placeholder="Enter one term per line..."
                onChange={(e) =>
                  setDirectTerms(e.target.value)
                }
              />
            </div>
          ) : (
            <div className="po-terms">
              {terms.length > 0 ? (
                terms.map((term) => (
                  <p key={term.tcNo}>
                    {term.tcNo}. {term.tcDescription}
                  </p>
                ))
              ) : (
                <p>No terms provided in quotation.</p>
              )}
            </div>
          )}
        </section>

        {/* ORDER SUMMARY */}

        <section className="po-card po-total-card">
          <h2>Order Summary</h2>

          {[
            ["Gross Amount", totals.poGrossAmount],
            ["Discount", totals.poDiscountAmount],
            ["GST Amount", totals.poTaxAmount],
            ["Round Off", totals.poRoundOff],
          ].map(([label, value]) => (
            <div
              className="po-total-row"
              key={label}
            >
              <span>{label}</span>

              <strong>
                {money(value)}
              </strong>
            </div>
          ))}

          <div className="po-total-row po-grand-total">
            <span>Grand Total</span>

            <strong>
              {money(totals.poTotalAmount)}
            </strong>
          </div>

        </section>
      </div>

      {/* ACTION BUTTONS */}

      <div className="po-actions">

        <button
          type="button"
          className="po-back-btn"
          disabled={saving}
          onClick={onBack}
        >
          Back
        </button>

        <button
          type="button"
          className="po-submit-btn"
          disabled={
            saving || !selectedMedicines.length
          }
          onClick={submit}
        >
          <Save size={18} />

          {saving
            ? "Saving..."
            : "Save Purchase Order"}
        </button>

      </div>
    </div>
  );
}

export default ReviewPurchaseOrder;