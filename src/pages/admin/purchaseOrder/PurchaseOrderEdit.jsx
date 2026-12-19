import { useState } from "react";
import { ArrowLeft, Save, Pencil } from "lucide-react";

import { money, calculateOrder } from "./PurchaseOrder";

import "../../../styles/purchaseOrder/PurchaseOrderEdit.css";

function PurchaseOrderEdit({
  purchaseOrder,
  saving,
  onBack,
  onUpdate,
}) {
  const [medicines, setMedicines] = useState(
    () => (purchaseOrder.details ?? purchaseOrder.medicines ?? [])
      .map((item) => ({
        ...item,
        purchaseQty: Number(item.qty ?? item.purchaseQty),
      }))
  );

  const [remarks, setRemarks] = useState(
    purchaseOrder.poRemarks ?? ""
  );

  const [error, setError] = useState("");

  const [terms, setTerms] = useState(
    () => (purchaseOrder.termsAndConditions ?? [])
      .map((term) =>
        typeof term === "string"
          ? term
          : term.tcDescription ?? ""
      ).join("\n")
  );

  const changeQuantity = (index, value) => {
    setMedicines((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              purchaseQty: value === "" ? "" : Number(value),
            }
          : item
      )
    );
  };

  const totals = calculateOrder(medicines);

  const submit = () => {
    if (
      medicines.some(
        (item) =>
          !Number.isFinite(Number(item.purchaseQty)) ||
          Number(item.purchaseQty) <= 0
      )
    ) {
      setError("All medicine quantities must be greater than zero.");
      return;
    }

    setError("");

    onUpdate({
      medicines,
      poRemarks: remarks,
      termsAndConditions: terms
        .split("\n")
        .map((term) => term.trim())
        .filter(Boolean)
        .map((term, index) => ({
          tcNo: index + 1,
          tcDescription: term,
        })),
    });
  };

  return (
    <div className="po-page po-edit-page">

      <header className="po-heading">
        <div>
          <span className="po-eyebrow">
            PURCHASE ORDER MANAGEMENT
          </span>
          <h1>Edit Purchase Order</h1>
          <p>Update order details and medicine quantities.</p>
        </div>

        <button className="po-back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Back
        </button>
      </header>

      {error && (
        <div className="po-alert po-alert-error">
          {error}
        </div>
      )}

      <section className="po-card">
        <h2><Pencil /> Order Details</h2>

        <div className="po-form-grid">
          {[
            ["PO Number", purchaseOrder.poNo],
            ["Quotation Number", purchaseOrder.quotationNo],
            ["Supplier", purchaseOrder.supplierName],
          ].map(([label, value]) => (
            <div className="po-field" key={label}>
              <label>{label}</label>
              <input
                readOnly
                aria-label={label}
                value={value ?? "—"}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="po-card">
        <h2>Update Medicines</h2>

        <div className="po-table-container">
          <table className="po-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>GST</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {medicines.map((item, index) => (
                <tr key={index}>
                  <td>{item.productName}</td>

                  <td>
                    <input
                      className="po-quantity"
                      aria-label={`Quantity for ${item.productName}`}
                      type="number"
                      min="0.001"
                      step="0.001"
                      value={item.purchaseQty}
                      onChange={(e) =>
                        changeQuantity(index, e.target.value)
                      }
                    />
                  </td>

                  <td>{money(item.rate)}</td>
                  <td>{item.gstPercent}%</td>
                  <td>{money(totals.details[index]?.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="po-card">
        <h2>Remarks & Terms</h2>

        <div className="po-edit-fields">

          <div className="po-field">
            <label htmlFor="editRemarks">Remarks</label>
            <textarea
              id="editRemarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <div className="po-field">
            <label htmlFor="editTerms">Terms & Conditions</label>
            <textarea
              id="editTerms"
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
            />
          </div>

        </div>
      </section>

      <section className="po-card po-total-card">
        <h2>Updated Order Summary</h2>

        {[
          ["Gross Amount", totals.poGrossAmount],
          ["Discount", totals.poDiscountAmount],
          ["GST Amount", totals.poTaxAmount],
          ["Round Off", totals.poRoundOff],
          ["Grand Total", totals.poTotalAmount],
        ].map(([label, value]) => (
          <div
            key={label}
            className={
              label === "Grand Total"
                ? "po-total-row po-grand-total"
                : "po-total-row"
            }
          >
            <span>{label}</span>
            <strong>{money(value)}</strong>
          </div>
        ))}
      </section>

      <div className="po-actions">
        <button className="po-back-btn" onClick={onBack}>
          Cancel
        </button>

        <button
          className="po-primary-btn"
          disabled={saving}
          onClick={submit}
        >
          <Save size={18} />
          {saving ? "Updating..." : "Update Purchase Order"}
        </button>
      </div>

    </div>
  );
}

export default PurchaseOrderEdit;