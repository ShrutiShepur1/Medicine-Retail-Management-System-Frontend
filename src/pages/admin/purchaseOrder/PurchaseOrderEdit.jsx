
import React, { useEffect, useMemo, useState } from "react";
import "../../../styles/purchaseOrder/PurchaseOrderEdit.css";

function PurchaseOrderEdit({
  purchaseOrder = null,
  onBack,
  onUpdate,
}) {
  const [formData, setFormData] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [terms, setTerms] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load existing purchase order
  useEffect(() => {
    if (!purchaseOrder) {
      setFormData(null);
      return;
    }

    const sourceItems =
      purchaseOrder.medicines ||
      purchaseOrder.medicineDetails ||
      purchaseOrder.items ||
      [];

    const mappedItems = sourceItems.map((item, index) => {
      const qty = Number(
        item.purchaseQty ?? item.qty ?? item.quantity ?? 0
      );

      const quotedQty = Number(item.quotedQty ?? qty);
      const alreadyOrderedQty = Number(
        item.alreadyOrderedQty ?? 0
      );

      return {
        productId: item.productId ?? item.ProductID ?? index + 1,
        productName:
          item.productName ?? item.medicineName ?? item.name ?? "",
        quotationDetailId: item.quotationDetailId ?? null,
        quotedQty,
        alreadyOrderedQty,
        remainingQty: Number(
          item.remainingQty ??
          Math.max(0, quotedQty - alreadyOrderedQty)
        ),
        purchaseQty: qty,
        freeQty: Number(item.freeQty ?? 0),
        rate: Number(item.rate ?? item.purchaseRate ?? 0),
        discountPercent: Number(item.discountPercent ?? 0),
        gstPercent: Number(item.gstPercent ?? 0),
      };
    });

    setFormData({
      ...purchaseOrder,
      poNo: purchaseOrder.poNo ?? purchaseOrder.PO_No ?? "",
      poDate:
        purchaseOrder.poDate ??
        purchaseOrder.PO_Date ??
        new Date().toISOString().slice(0, 10),
      quotationNo:
        purchaseOrder.quotationNo ??
        purchaseOrder.QuotationNo ??
        "",
      distributorName:
        purchaseOrder.distributorName ??
        purchaseOrder.supplierName ??
        "",
      distributorId:
        purchaseOrder.distributorId ??
        purchaseOrder.supplierId ??
        "",
      retailerId: purchaseOrder.retailerId ?? "",
      medicines: mappedItems,
    });

    setRemarks(purchaseOrder.remarks ?? "");

    setTerms(
      purchaseOrder.termsAndConditions ??
      purchaseOrder.terms ??
      []
    );
  }, [purchaseOrder]);

  // Update medicine quantity
  const handleQuantityChange = (productId, value) => {
    const newQty = value === "" ? "" : Number(value);

    setFormData((previous) => ({
      ...previous,
      medicines: previous.medicines.map((item) => {
        if (item.productId !== productId) return item;

        return {
          ...item,
          purchaseQty: newQty,
        };
      }),
    }));
  };

  // Calculate medicine amount
  const calculations = useMemo(() => {
    if (!formData) {
      return {
        grossAmount: 0,
        discountAmount: 0,
        taxableAmount: 0,
        gstAmount: 0,
        roundOff: 0,
        grandTotal: 0,
      };
    }

    let grossAmount = 0;
    let discountAmount = 0;
    let gstAmount = 0;

    formData.medicines.forEach((item) => {
      const qty = Number(item.purchaseQty) || 0;
      const rate = Number(item.rate) || 0;
      const discount = Number(item.discountPercent) || 0;
      const gst = Number(item.gstPercent) || 0;

      const gross = qty * rate;
      const discountValue = gross * discount / 100;
      const taxable = gross - discountValue;
      const gstValue = taxable * gst / 100;

      grossAmount += gross;
      discountAmount += discountValue;
      gstAmount += gstValue;
    });

    const taxableAmount = grossAmount - discountAmount;
    const beforeRoundOff = taxableAmount + gstAmount;
    const grandTotal = Math.round(beforeRoundOff);
    const roundOff = grandTotal - beforeRoundOff;

    return {
      grossAmount,
      discountAmount,
      taxableAmount,
      gstAmount,
      roundOff,
      grandTotal,
    };
  }, [formData]);

  // Add a new term
  const addTerm = () => {
    setTerms((previous) => [...previous, ""]);
  };

  // Edit a term
  const updateTerm = (index, value) => {
    setTerms((previous) =>
      previous.map((term, i) => i === index ? value : term)
    );
  };

  // Remove a term
  const removeTerm = (index) => {
    setTerms((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Validate and update purchase order
  const handleUpdate = async () => {
    if (!formData) return;

    setError("");

    if (!formData.medicines.length) {
      setError("No medicine details found.");
      return;
    }

    for (const item of formData.medicines) {
      const qty = Number(item.purchaseQty);

      // Available quantity for editing:
      // Add the current PO quantity back to remaining quantity.
      const maxAllowed =
        Number(item.remainingQty) +
        Number(item.alreadyOrderedQty);

      if (!Number.isFinite(qty) || qty <= 0) {
        setError(`Enter a valid quantity for ${item.productName}.`);
        return;
      }

      if (qty > maxAllowed) {
        setError(
          `${item.productName}: Maximum allowed quantity is ${maxAllowed}.`
        );
        return;
      }

      if (qty < 0) {
        setError("Quantity cannot be negative.");
        return;
      }
    }

    const updatedData = {
      ...formData,
      remarks,
      termsAndConditions: terms.filter(
        (term) => term.trim() !== ""
      ),
      grossAmount: calculations.grossAmount,
      discountAmount: calculations.discountAmount,
      taxAmount: calculations.gstAmount,
      roundOff: calculations.roundOff,
      totalAmount: calculations.grandTotal,
      medicines: formData.medicines.map((item) => ({
        ...item,
        purchaseQty: Number(item.purchaseQty),
      })),
    };

    try {
      setSaving(true);

      if (onUpdate) {
        await onUpdate(updatedData);
      } else {
        console.log("Updated Purchase Order:", updatedData);
        alert("Demo: Purchase Order data prepared. No backend is connected.");
      }
    } catch (err) {
      setError(err.message || "Unable to update purchase order.");
    } finally {
      setSaving(false);
    }
  };

  const formatAmount = (amount) =>
    `₹ ${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  if (!purchaseOrder || !formData) {
    return (
      <div className="po-edit-page">
        <div className="po-edit-empty">
          <h2>Purchase Order Not Found</h2>
          <p>Please select an existing purchase order to edit.</p>
          <button className="po-edit-back-btn" onClick={onBack}>
            Back to Purchase Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="po-edit-page">

      {/* Page Heading */}
      <div className="po-edit-heading">
        <div>
          <span className="po-edit-subtitle">
            MEDICARE · PURCHASE MANAGEMENT
          </span>
          <h2>Edit Purchase Order</h2>
          <p>Update existing quotation-based purchase order details.</p>
        </div>

        <div className="po-edit-status">
          <span>PO STATUS</span>
          <strong>
            {formData.poStatus ?? formData.status ?? "Draft"}
          </strong>
        </div>
      </div>

      {/* PO Information */}
      <div className="po-edit-card">
        <div className="po-edit-card-title">
          <span className="po-edit-icon">01</span>
          <div>
            <h3>Purchase Order Information</h3>
            <p>Existing purchase order details</p>
          </div>
        </div>

        <div className="po-edit-grid">
          <div className="po-edit-field">
            <label>PO Number</label>
            <input value={formData.poNo} readOnly />
          </div>

          <div className="po-edit-field">
            <label>PO Date</label>
            <input type="date" value={formData.poDate} readOnly />
          </div>

          <div className="po-edit-field">
            <label>Quotation Number</label>
            <input value={formData.quotationNo} readOnly />
          </div>

          <div className="po-edit-field">
            <label>Distributor ID</label>
            <input value={formData.distributorId} readOnly />
          </div>

          <div className="po-edit-field">
            <label>Distributor Name</label>
            <input value={formData.distributorName} readOnly />
          </div>

          <div className="po-edit-field">
            <label>Retailer ID</label>
            <input value={formData.retailerId} readOnly />
          </div>
        </div>
      </div>

      {/* Medicine Details */}
      <div className="po-edit-card">
        <div className="po-edit-card-title">
          <span className="po-edit-icon">02</span>
          <div>
            <h3>Purchase Order Medicine Details</h3>
            <p>Update quantities within quotation limits</p>
          </div>
        </div>

        <div className="po-edit-table-wrapper">
          <table className="po-edit-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Quoted Qty</th>
                <th>Already Ordered</th>
                <th>Remaining Qty</th>
                <th>PO Qty</th>
                <th>Rate</th>
                <th>Discount</th>
                <th>GST</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {formData.medicines.map((item) => {
                const qty = Number(item.purchaseQty) || 0;
                const gross = qty * item.rate;
                const discount =
                  gross * item.discountPercent / 100;
                const taxable = gross - discount;
                const gst = taxable * item.gstPercent / 100;
                const amount = taxable + gst;

                const maxAllowed =
                  item.remainingQty + item.alreadyOrderedQty;

                return (
                  <tr key={item.productId}>
                    <td>
                      <strong>{item.productName}</strong>
                      <small>ID: {item.productId}</small>
                    </td>

                    <td>{item.quotedQty}</td>
                    <td>{item.alreadyOrderedQty}</td>

                    <td>
                      <span className="po-edit-remaining">
                        {item.remainingQty}
                      </span>
                    </td>

                    <td>
                      <input
                        className="po-edit-qty-input"
                        type="number"
                        min="1"
                        max={maxAllowed}
                        step="1"
                        value={item.purchaseQty}
                        onChange={(e) =>
                          handleQuantityChange(
                            item.productId,
                            e.target.value
                          )
                        }
                      />
                    </td>

                    <td>{formatAmount(item.rate)}</td>
                    <td>{item.discountPercent}%</td>
                    <td>{item.gstPercent}%</td>
                    <td className="po-edit-amount">
                      {formatAmount(amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="po-edit-note">
          <span>!</span>
          Quotation Rate, Discount and GST are fixed and cannot be edited.
        </div>
      </div>

      {/* Terms and Remarks */}
      <div className="po-edit-card">
        <div className="po-edit-card-title">
          <span className="po-edit-icon">03</span>
          <div>
            <h3>Terms and Conditions</h3>
            <p>Review and update permitted purchase order terms</p>
          </div>
        </div>

        {terms.map((term, index) => (
          <div className="po-edit-term-row" key={index}>
            <span>{index + 1}.</span>
            <input
              value={term}
              onChange={(e) => updateTerm(index, e.target.value)}
              placeholder="Enter terms and conditions"
            />
            <button
              type="button"
              onClick={() => removeTerm(index)}
            >
              Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          className="po-edit-add-term"
          onClick={addTerm}
        >
          + Add New Term
        </button>

        <div className="po-edit-remarks">
          <label>Remarks</label>
          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Enter purchase order remarks..."
          />
        </div>
      </div>

      {/* Total Summary */}
      <div className="po-edit-card po-edit-total-card">
        <h3>Purchase Order Summary</h3>

        <div className="po-edit-total-row">
          <span>Gross Amount</span>
          <strong>{formatAmount(calculations.grossAmount)}</strong>
        </div>

        <div className="po-edit-total-row">
          <span>Discount Amount</span>
          <strong>{formatAmount(calculations.discountAmount)}</strong>
        </div>

        <div className="po-edit-total-row">
          <span>Taxable Amount</span>
          <strong>{formatAmount(calculations.taxableAmount)}</strong>
        </div>

        <div className="po-edit-total-row">
          <span>GST Amount</span>
          <strong>{formatAmount(calculations.gstAmount)}</strong>
        </div>

        <div className="po-edit-total-row">
          <span>Round Off</span>
          <strong>{formatAmount(calculations.roundOff)}</strong>
        </div>

        <div className="po-edit-total-row po-edit-grand-total">
          <span>Grand Total</span>
          <strong>{formatAmount(calculations.grandTotal)}</strong>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="po-edit-error">
          {error}
        </div>
      )}

      {/* Action Buttons */}
      <div className="po-edit-actions">
        <button
          type="button"
          className="po-edit-back-btn"
          onClick={onBack}
          disabled={saving}
        >
          Cancel / Back
        </button>

        <button
          type="button"
          className="po-edit-update-btn"
          onClick={handleUpdate}
          disabled={saving}
        >
          {saving ? "Updating..." : "Update Purchase Order"}
        </button>
      </div>

    </div>
  );
}

export default PurchaseOrderEdit;
