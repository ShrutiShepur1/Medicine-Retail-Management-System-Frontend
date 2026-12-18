
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Save,
  Pencil,
} from "lucide-react";

import "../../../styles/receipt/EditReceipt.css";

function EditReceipt({ receipt, onBack, onUpdate }) {
  const [receiptDate, setReceiptDate] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [remarks, setRemarks] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!receipt) return;

    setReceiptDate(receipt.receiptDate || "");
    setInvoiceNo(receipt.invoiceNo || "");
    setRemarks(receipt.remarks || "");

    setItems(
      (receipt.items || []).map((item) => ({
        ...item,
        receivedQty: Number(item.receivedQty || 0),
        damagedQty: Number(item.damagedQty || 0),
        acceptedQty: Number(item.acceptedQty || 0),
      }))
    );
  }, [receipt]);

  if (!receipt) {
    return (
      <div className="edit-receipt-page">
        <h2>Receipt not found</h2>
        <button className="receipt-secondary-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back
        </button>
      </div>
    );
  }

  const handleQuantityChange = (productId, field, value) => {
    const numericValue = Math.max(0, Number(value || 0));

    setItems((previous) =>
      previous.map((item) => {
        if (item.productId !== productId) return item;

        const updated = {
          ...item,
          [field]: numericValue,
        };

        updated.acceptedQty = Math.max(
          0,
          updated.receivedQty - updated.damagedQty
        );

        return updated;
      })
    );
  };

  const acceptedTotal = items.reduce(
    (sum, item) => sum + item.acceptedQty,
    0
  );

  const damagedTotal = items.reduce(
    (sum, item) => sum + item.damagedQty,
    0
  );

  const grossAmount = items.reduce(
    (sum, item) =>
      sum + item.acceptedQty * Number(item.rate || 0),
    0
  );

  const taxAmount = items.reduce(
    (sum, item) =>
      sum +
      item.acceptedQty *
        Number(item.rate || 0) *
        Number(item.gstPercent || 0) /
        100,
    0
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!receiptDate || !invoiceNo.trim()) {
      setError("Receipt date and supplier invoice number are required.");
      return;
    }

    for (const item of items) {
      if (item.receivedQty < 0 || item.damagedQty < 0) {
        setError("Quantity cannot be negative.");
        return;
      }

      if (item.damagedQty > item.receivedQty) {
        setError(
          `${item.productName}: Damaged quantity cannot exceed received quantity.`
        );
        return;
      }

      // Include the current receipt's accepted quantity when checking
      // the PO limit. This avoids counting this receipt twice.
      const maxAllowed =
  Number(item.orderedQty || 0) -
  Number(item.previouslyReceivedQty || 0);

      if (item.acceptedQty > maxAllowed) {
        setError(
          `${item.productName}: Accepted quantity exceeds the remaining PO quantity.`
        );
        return;
      }
    }

    if (!items.some((item) => item.acceptedQty > 0)) {
      setError("At least one medicine must have an accepted quantity.");
      return;
    }

    const updatedReceipt = {
      ...receipt,
      receiptDate,
      invoiceNo: invoiceNo.trim(),
      remarks,
      items: items.map((item) => ({
        ...item,
        amount: item.acceptedQty * Number(item.rate || 0),
      })),
      totalAcceptedQty: acceptedTotal,
      totalDamagedQty: damagedTotal,
      grossAmount,
      taxAmount,
      totalAmount: grossAmount + taxAmount,
    };

    onUpdate?.(updatedReceipt);
  };

  return (
    <div className="edit-receipt-page">
      <div className="edit-receipt-heading">
        <div>
          <span className="receipt-eyebrow">GOODS RECEIPT / EDIT</span>
          <h1>Edit Goods Receipt</h1>
          <p>Update the receipt details and medicine quantities.</p>
        </div>

        <button className="receipt-secondary-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="edit-receipt-card">
          <div className="edit-receipt-info-grid">
            <div>
              <label>Receipt Number</label>
              <input value={receipt.receiptNo || ""} readOnly />
            </div>
            <div>
              <label>Purchase Order</label>
              <input value={receipt.poNo || ""} readOnly />
            </div>
            <div>
              <label>Supplier</label>
              <input value={receipt.supplierName || ""} readOnly />
            </div>
            <div>
              <label>Receipt Date *</label>
              <input
                type="date"
                value={receiptDate}
                onChange={(event) => setReceiptDate(event.target.value)}
                required
              />
            </div>
            <div>
              <label>Supplier Invoice Number *</label>
              <input
                value={invoiceNo}
                onChange={(event) => setInvoiceNo(event.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="edit-receipt-card">
          <h2>Medicine Details</h2>

          <div className="edit-receipt-table-wrapper">
            <table className="edit-receipt-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Ordered Qty</th>
                  <th>Received Qty</th>
                  <th>Damaged Qty</th>
                  <th>Accepted Qty</th>
                  <th>Rate</th>
                  <th>GST</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.productId}>
                    <td>
                      <strong>{item.productName}</strong>
                      <small>{item.batchNo || "No batch"}</small>
                    </td>
                    <td>{Number(item.orderedQty || 0).toFixed(3)}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        step="0.001"
                        value={item.receivedQty}
                        onChange={(event) =>
                          handleQuantityChange(
                            item.productId,
                            "receivedQty",
                            event.target.value
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        step="0.001"
                        value={item.damagedQty}
                        onChange={(event) =>
                          handleQuantityChange(
                            item.productId,
                            "damagedQty",
                            event.target.value
                          )
                        }
                      />
                    </td>
                    <td className="edit-receipt-accepted">
                      {item.acceptedQty.toFixed(3)}
                    </td>
                    <td>₹{Number(item.rate || 0).toFixed(2)}</td>
                    <td>{Number(item.gstPercent || 0).toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="edit-receipt-card">
          <div className="edit-receipt-bottom">
            <div>
              <label>Remarks</label>
              <textarea
                rows="5"
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                placeholder="Enter receipt remarks..."
              />
            </div>

            <div className="edit-receipt-summary">
              <div>
                <span>Accepted Quantity</span>
                <strong>{acceptedTotal.toFixed(3)}</strong>
              </div>
              <div>
                <span>Damaged Quantity</span>
                <strong>{damagedTotal.toFixed(3)}</strong>
              </div>
              <div>
                <span>Gross Amount</span>
                <strong>₹{grossAmount.toFixed(2)}</strong>
              </div>
              <div>
                <span>GST Amount</span>
                <strong>₹{taxAmount.toFixed(2)}</strong>
              </div>
              <div className="edit-receipt-grand-total">
                <span>Net Amount</span>
                <strong>
                  ₹{(grossAmount + taxAmount).toFixed(2)}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {error && <div className="receipt-form-error">{error}</div>}

        <div className="edit-receipt-actions">
          <button
            type="button"
            className="receipt-secondary-btn"
            onClick={onBack}
          >
            Cancel
          </button>
          <button type="submit" className="receipt-primary-btn">
            <Save size={18} /> Update Receipt
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditReceipt;
