import { useState } from "react";
import { ArrowLeft, ClipboardCheck, Save } from "lucide-react";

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
  const [poNo] = useState(
    () => `PO-${Date.now()}`
  );

  const [remarks, setRemarks] = useState("");

  const totals = calculateOrder(selectedMedicines);

  const terms = (quotation?.termsAndConditions ?? [])
    .map((term, index) => ({
      tcNo: index + 1,
      tcDescription:
        typeof term === "string"
          ? term
          : term.tcDescription ?? term.termDescription ?? "",
    }))
    .filter((term) => term.tcDescription);

  const submit = () => {
    const now = new Date();

    const localDate = new Date(
      now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 19);

    onSubmit({
      poNo,
      poDate: localDate,
      poRemarks: remarks,
      termsAndConditions: terms,
    });
  };

  return (
    <div className="po-page po-review-page">

      <header className="po-heading">
        <div>
          <span className="po-eyebrow">
            STEP 03 / ORDER REVIEW
          </span>
          <h1>Review Purchase Order</h1>
          <p>Verify the order before saving.</p>
        </div>

        <button className="po-back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Back
        </button>
      </header>

      <section className="po-card">
        <h2><ClipboardCheck /> Order Information</h2>

        <div className="po-form-grid">
          {[
            ["PO Number", poNo],
            ["Quotation Number", quotation?.quotationNo],
            ["Supplier", quotation?.distributor],
            ["Retailer", quotation?.retailer],
          ].map(([label, value]) => (
            <div className="po-field" key={label}>
              <label>{label}</label>
              <input
                readOnly
                aria-label={label}
                value={value ?? ""}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="po-card">
        <h2>Selected Medicines</h2>

        <div className="po-table-container">
          <table className="po-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>Discount</th>
                <th>GST</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {totals.details.map((item, index) => (
                <tr key={item.quotationDetailId ?? index}>
                  <td>{item.productName}</td>
                  <td>{item.qty}</td>
                  <td>{money(item.rate)}</td>
                  <td>{money(item.discountAmount)}</td>
                  <td>{money(item.taxAmount)}</td>
                  <td>{money(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="po-review-grid">

        <section className="po-card">
          <h2>Remarks & Terms</h2>

          <div className="po-field">
            <label htmlFor="poRemarks">Remarks</label>

            <textarea
              id="poRemarks"
              value={remarks}
              placeholder="Enter additional remarks..."
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <div className="po-terms">
            {terms.length
              ? terms.map((term) => (
                  <p key={term.tcNo}>
                    {term.tcNo}. {term.tcDescription}
                  </p>
                ))
              : <p>No terms provided in quotation.</p>}
          </div>
        </section>

        <section className="po-card po-total-card">
          <h2>Order Summary</h2>

          {[
            ["Gross Amount", totals.poGrossAmount],
            ["Discount", totals.poDiscountAmount],
            ["GST Amount", totals.poTaxAmount],
            ["Round Off", totals.poRoundOff],
          ].map(([label, value]) => (
            <div className="po-total-row" key={label}>
              <span>{label}</span>
              <strong>{money(value)}</strong>
            </div>
          ))}

          <div className="po-total-row po-grand-total">
            <span>Grand Total</span>
            <strong>{money(totals.poTotalAmount)}</strong>
          </div>
        </section>

      </div>

      <div className="po-actions">
        <button
          className="po-back-btn"
          disabled={saving}
          onClick={onBack}
        >
          Back
        </button>

        <button
          className="po-submit-btn"
          disabled={saving || !selectedMedicines.length}
          onClick={submit}
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Purchase Order"}
        </button>
      </div>

    </div>
  );
}

export default ReviewPurchaseOrder;