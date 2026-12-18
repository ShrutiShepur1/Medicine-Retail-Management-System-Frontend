
import { useMemo, useState } from "react";
import "../../../styles/purchaseOrder/ReviewPurchaseOrder.css";

function ReviewPurchaseOrder({
  quotation = null,
  selectedMedicines = [],
  onBack,
  onSubmit,
}) {
  const [remarks, setRemarks] = useState("");
  const [terms, setTerms] = useState([
    "Goods once sold will not be returned without approval.",
    "Payment should be made as per agreed terms.",
    "All medicines must have valid expiry dates.",
  ]);
  const [submitting, setSubmitting] = useState(false);

  const calculations = useMemo(() => {
    let gross = 0;
    let discount = 0;
    let taxable = 0;
    let gst = 0;

    const details = selectedMedicines.map((medicine) => {
      const qty = Number(medicine.purchaseQty || 0);
      const rate = Number(medicine.rate || 0);
      const discountPercent = Number(medicine.discountPercent || 0);
      const gstPercent = Number(medicine.gstPercent || 0);

      const grossAmount = qty * rate;
      const discountAmount =
        (grossAmount * discountPercent) / 100;
      const taxableAmount = grossAmount - discountAmount;
      const taxAmount = (taxableAmount * gstPercent) / 100;
      const amount = taxableAmount + taxAmount;

      gross += grossAmount;
      discount += discountAmount;
      taxable += taxableAmount;
      gst += taxAmount;

      return {
        ...medicine,
        qty,
        rate,
        discountPercent,
        discountAmount,
        grossAmount,
        taxableAmount,
        gstPercent,
        taxAmount,
        amount,
      };
    });

    const total = taxable + gst;
    const roundOff = Math.round(total) - total;

    return {
      details,
      gross,
      discount,
      taxable,
      gst,
      roundOff,
      total: total + roundOff,
    };
  }, [selectedMedicines]);

  const formatAmount = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });

  const handleTermChange = (index, value) => {
    setTerms((previous) =>
      previous.map((term, i) => (i === index ? value : term))
    );
  };

  const addTerm = () => {
    setTerms((previous) => [...previous, ""]);
  };

  const removeTerm = (index) => {
    setTerms((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async () => {
    if (selectedMedicines.length === 0) {
      alert("No medicines selected.");
      return;
    }

    const purchaseOrderData = {
      poNo: `PO-${Date.now()}`,
      poDate: new Date().toISOString().split("T")[0],
      supplierId: quotation?.distributorId || "",
      supplierName: quotation?.distributor || "",
      poGrossAmount: calculations.gross,
      poDiscountAmount: calculations.discount,
      poTaxAmount: calculations.gst,
      poRoundOff: calculations.roundOff,
      poTotalAmount: calculations.total,
      poRemarks: remarks,
      createdBy: "Frontend Demo",
      details: calculations.details.map((medicine) => ({
        productId: medicine.productId,
        productName: medicine.productName,
        qty: medicine.qty,
        freeQty: 0,
        rate: medicine.rate,
        discountPercent: medicine.discountPercent,
        discountAmount: medicine.discountAmount,
        grossAmount: medicine.grossAmount,
        taxableAmount: medicine.taxableAmount,
        gstPercent: medicine.gstPercent,
        taxAmount: medicine.taxAmount,
        amount: medicine.amount,
      })),
      termsAndConditions: terms
        .filter((term) => term.trim())
        .map((term, index) => ({
          tcNo: index + 1,
          tcDescription: term,
        })),
    };

    try {
      setSubmitting(true);
      await onSubmit?.(purchaseOrderData);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="po-page">

      {/* HEADER */}
      <section className="po-heading">
        <div>
          <span className="po-eyebrow">PURCHASE MANAGEMENT</span>
          <h1>Review Purchase Order</h1>
          <p>Verify medicines, taxes and total amount before submission.</p>
        </div>

        <button className="po-back-btn" onClick={onBack}>
          ← Back
        </button>
      </section>

      {/* STEP INDICATOR */}
      <div className="po-step-card">
        <div className="po-step completed">
          <span>✓</span>
          <p>Quotation Details</p>
        </div>

        <div className="po-step-line"></div>

        <div className="po-step completed">
          <span>✓</span>
          <p>Select Medicines</p>
        </div>

        <div className="po-step-line"></div>

        <div className="po-step active">
          <span>3</span>
          <p>Review & Submit</p>
        </div>

        <div className="po-step-line"></div>

        <div className="po-step">
          <span>4</span>
          <p>Confirmation</p>
        </div>
      </div>

      {/* SUPPLIER DETAILS */}
      <section className="po-card">
        <h2>Supplier Information</h2>

        <div className="po-form-grid">
          <div className="po-field">
            <label>Quotation Number</label>
            <input value={quotation?.quotationNo || "-"} readOnly />
          </div>

          <div className="po-field">
            <label>Supplier Name</label>
            <input value={quotation?.distributor || "-"} readOnly />
          </div>

          <div className="po-field">
            <label>Supplier ID</label>
            <input value={quotation?.distributorId || "-"} readOnly />
          </div>

          <div className="po-field">
            <label>Purchase Order Date</label>
            <input
              value={new Date().toLocaleDateString("en-IN")}
              readOnly
            />
          </div>
        </div>
      </section>

      {/* MEDICINE DETAILS */}
      <section className="po-card">
        <h2>Selected Medicine Details</h2>

        <div className="po-table-container">
          <table className="po-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Gross</th>
                <th>Discount</th>
                <th>Taxable</th>
                <th>GST</th>
                <th>Tax Amount</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {calculations.details.map((medicine) => (
                <tr key={medicine.productId}>
                  <td>{medicine.productName}</td>
                  <td>{medicine.qty}</td>
                  <td>{formatAmount(medicine.rate)}</td>
                  <td>{formatAmount(medicine.grossAmount)}</td>
                  <td>{formatAmount(medicine.discountAmount)}</td>
                  <td>{formatAmount(medicine.taxableAmount)}</td>
                  <td>{medicine.gstPercent}%</td>
                  <td>{formatAmount(medicine.taxAmount)}</td>
                  <td>
                    <strong>{formatAmount(medicine.amount)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* TERMS AND CONDITIONS */}
      <section className="po-card">
        <div className="po-list-header">
          <div>
            <h2>Terms & Conditions</h2>
            <p>Add or edit purchase order terms.</p>
          </div>

          <button className="po-fetch-btn" onClick={addTerm}>
            + Add Term
          </button>
        </div>

        {terms.map((term, index) => (
          <div className="po-term-row" key={index}>
            <span>{index + 1}.</span>

            <input
              type="text"
              value={term}
              onChange={(e) =>
                handleTermChange(index, e.target.value)
              }
              placeholder="Enter term and condition"
            />

            <button
              className="po-delete-btn"
              onClick={() => removeTerm(index)}
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      {/* REMARKS */}
      <section className="po-card">
        <h2>Remarks</h2>

        <div className="po-field">
          <label>Additional Notes</label>
          <textarea
            rows="4"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Enter any additional remarks..."
          />
        </div>
      </section>

      {/* AMOUNT SUMMARY */}
      <section className="po-card po-review-summary">
        <h2>Purchase Order Summary</h2>

        <div className="po-summary-row">
          <span>Gross Amount</span>
          <strong>{formatAmount(calculations.gross)}</strong>
        </div>

        <div className="po-summary-row">
          <span>Total Discount</span>
          <strong>- {formatAmount(calculations.discount)}</strong>
        </div>

        <div className="po-summary-row">
          <span>Taxable Amount</span>
          <strong>{formatAmount(calculations.taxable)}</strong>
        </div>

        <div className="po-summary-row">
          <span>GST Amount</span>
          <strong>{formatAmount(calculations.gst)}</strong>
        </div>

        <div className="po-summary-row">
          <span>Round Off</span>
          <strong>{formatAmount(calculations.roundOff)}</strong>
        </div>

        <div className="po-summary-total">
          <span>Grand Total</span>
          <h2>{formatAmount(calculations.total)}</h2>
        </div>
      </section>

      {/* ACTIONS */}
      <div className="po-form-actions">
        <button className="po-back-btn" onClick={onBack}>
          ← Previous
        </button>

        <button
          className="po-submit-btn"
          onClick={handleSubmit}
          disabled={submitting || selectedMedicines.length === 0}
        >
          {submitting ? "Submitting..." : "Submit Purchase Order →"}
        </button>
      </div>

    </div>
  );
}

export default ReviewPurchaseOrder;
