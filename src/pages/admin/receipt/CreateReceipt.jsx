
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Save,
  PackageCheck,
  FileText,
  Truck,
  CalendarDays,
} from "lucide-react";

import "../../../styles/receipt/CreateReceipt.css";

function CreateReceipt({
  purchaseOrders = [],
  receipts = [],
  onSave,
  onBack,
}) {
  const [poId, setPoId] = useState("");
  const [receiptDate, setReceiptDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [invoiceNo, setInvoiceNo] = useState("");
  const [remarks, setRemarks] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const selectedPO = purchaseOrders.find(
    (po) => String(po.poId) === String(poId)
  );

  const alreadyReceived = (purchaseOrderId, productId) => {
    return receipts.reduce((sum, receipt) => {
      if (String(receipt.poId) !== String(purchaseOrderId)) {
        return sum;
      }

      return sum + (receipt.items || []).reduce(
        (itemSum, item) =>
          String(item.productId) === String(productId)
            ? itemSum + Number(item.acceptedQty || 0)
            : itemSum,
        0
      );
    }, 0);
  };

  const handlePOChange = (value) => {
    setPoId(value);
    setError("");

    const po = purchaseOrders.find(
      (item) => String(item.poId) === String(value)
    );

    if (!po) {
      setItems([]);
      return;
    }

    const newItems = (po.medicines || [])
      .map((medicine) => {
        const receivedBefore = alreadyReceived(
          po.poId,
          medicine.productId
        );

        return {
          ...medicine,
          receivedQty: 0,
          damagedQty: 0,
          acceptedQty: 0,
          previouslyReceivedQty: receivedBefore,
          remainingQty: Math.max(
            0,
            Number(medicine.orderedQty || 0) - receivedBefore
          ),
        };
      })
      .filter((item) => item.remainingQty > 0);

    setItems(newItems);
  };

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

  const totals = useMemo(() => {
    const acceptedQty = items.reduce(
      (sum, item) => sum + Number(item.acceptedQty || 0),
      0
    );

    const damagedQty = items.reduce(
      (sum, item) => sum + Number(item.damagedQty || 0),
      0
    );

    const grossAmount = items.reduce(
      (sum, item) =>
        sum +
        Number(item.acceptedQty || 0) *
          Number(item.rate || 0),
      0
    );

    const taxAmount = items.reduce(
      (sum, item) => {
        const taxable =
          Number(item.acceptedQty || 0) *
          Number(item.rate || 0);

        return sum + taxable * Number(item.gstPercent || 0) / 100;
      },
      0
    );

    return {
      acceptedQty,
      damagedQty,
      grossAmount,
      taxAmount,
      totalAmount: grossAmount + taxAmount,
    };
  }, [items]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!selectedPO) {
      setError("Please select a Purchase Order.");
      return;
    }

    if (!receiptDate) {
      setError("Please select the receipt date.");
      return;
    }

    if (!invoiceNo.trim()) {
      setError("Please enter the supplier invoice number.");
      return;
    }

    const hasReceivedItems = items.some(
      (item) => Number(item.receivedQty) > 0
    );

    if (!hasReceivedItems) {
      setError("Enter received quantity for at least one medicine.");
      return;
    }

    for (const item of items) {
      if (
        Number(item.receivedQty) >
        Number(item.remainingQty)
      ) {
        setError(
          `${item.productName}: Received quantity cannot exceed remaining PO quantity.`
        );
        return;
      }

      if (Number(item.damagedQty) > Number(item.receivedQty)) {
        setError(
          `${item.productName}: Damaged quantity cannot exceed received quantity.`
        );
        return;
      }
    }

    const receiptItems = items
      .filter((item) => Number(item.receivedQty) > 0)
      .map((item) => ({
        ...item,
        receivedQty: Number(item.receivedQty),
        damagedQty: Number(item.damagedQty),
        acceptedQty: Number(item.acceptedQty),
        amount:
          Number(item.acceptedQty) * Number(item.rate || 0),
      }));

    if (!receiptItems.some((item) => item.acceptedQty > 0)) {
      setError("At least one medicine must have an accepted quantity.");
      return;
    }

    onSave?.({
      poId: selectedPO.poId,
      poNo: selectedPO.poNo,
      poDate: selectedPO.poDate,
      supplierId: selectedPO.supplierId,
      supplierName: selectedPO.supplierName,
      receiptDate,
      invoiceNo: invoiceNo.trim(),
      remarks,
      items: receiptItems,
      totalAcceptedQty: totals.acceptedQty,
      totalDamagedQty: totals.damagedQty,
      grossAmount: totals.grossAmount,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
    });
  };

  return (
    <div className="create-receipt-page">
      <div className="receipt-form-heading">
        <div>
          <span className="receipt-eyebrow">INVENTORY / GOODS RECEIPT</span>
          <h1>Create Goods Receipt</h1>
          <p>Record medicines received against a purchase order.</p>
        </div>

        <button className="receipt-secondary-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to List
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <section className="receipt-form-card">
          <div className="receipt-section-title">
            <FileText size={21} />
            <div>
              <h2>Receipt Information</h2>
              <p>Enter purchase order and supplier invoice details.</p>
            </div>
          </div>

          <div className="receipt-form-grid">
            <div className="receipt-field">
              <label>Receipt Number</label>
              <input value="Auto Generated on Save" readOnly />
            </div>

            <div className="receipt-field">
              <label>Receipt Date *</label>
              <div className="receipt-input-icon">
                <CalendarDays size={17} />
                <input
                  type="date"
                  value={receiptDate}
                  onChange={(event) => setReceiptDate(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="receipt-field">
              <label>Purchase Order Number *</label>
              <select
                value={poId}
                onChange={(event) => handlePOChange(event.target.value)}
                required
              >
                <option value="">Select Purchase Order</option>
                {purchaseOrders
                  .filter((po) =>
                    ["Submitted", "Partially_Received"].includes(po.status)
                  )
                  .map((po) => (
                    <option key={po.poId} value={po.poId}>
                      {po.poNo}
                    </option>
                  ))}
              </select>
            </div>

            <div className="receipt-field">
              <label>Supplier Invoice Number *</label>
              <input
                type="text"
                placeholder="Enter supplier invoice number"
                value={invoiceNo}
                onChange={(event) => setInvoiceNo(event.target.value)}
                required
              />
            </div>

            <div className="receipt-field">
              <label>Supplier Name</label>
              <div className="receipt-input-icon">
                <Truck size={17} />
                <input
                  value={selectedPO?.supplierName || ""}
                  placeholder="Auto-filled from PO"
                  readOnly
                />
              </div>
            </div>

            <div className="receipt-field">
              <label>Purchase Order Date</label>
              <input
                value={
                  selectedPO?.poDate
                    ? new Date(selectedPO.poDate).toLocaleDateString("en-IN")
                    : ""
                }
                placeholder="Auto-filled from PO"
                readOnly
              />
            </div>
          </div>
        </section>

        <section className="receipt-form-card">
          <div className="receipt-section-title">
            <PackageCheck size={21} />
            <div>
              <h2>Medicine Receipt Details</h2>
              <p>Enter received and damaged quantities for each medicine.</p>
            </div>
          </div>

          {!selectedPO ? (
            <div className="receipt-select-message">
              <PackageCheck size={38} />
              <h3>Select a Purchase Order</h3>
              <p>Medicine details will appear here after selecting a PO.</p>
            </div>
          ) : items.length === 0 ? (
            <div className="receipt-select-message">
              <PackageCheck size={38} />
              <h3>No Pending Medicines</h3>
              <p>All medicine quantities in this purchase order have already been received.</p>
            </div>
          ) : (
            <div className="receipt-items-table-wrapper">
              <table className="receipt-items-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Batch No.</th>
                    <th>Ordered Qty</th>
                    <th>Previously Received</th>
                    <th>Remaining Qty</th>
                    <th>Received Qty</th>
                    <th>Damaged Qty</th>
                    <th>Accepted Qty</th>
                    <th>Rate (₹)</th>
                    <th>GST %</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => (
                    <tr key={item.productId}>
                      <td>
                        <strong>{item.productName}</strong>
                        <small>{item.productCode}</small>
                      </td>
                      <td>{item.batchNo || "-"}</td>
                      <td>{Number(item.orderedQty).toFixed(3)}</td>
                      <td>{Number(item.previouslyReceivedQty).toFixed(3)}</td>
                      <td>
                        <span className="receipt-remaining">
                          {Number(item.remainingQty).toFixed(3)}
                        </span>
                      </td>
                      <td>
                        <input
                          className="receipt-qty-input"
                          type="number"
                          min="0"
                          max={item.remainingQty}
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
                          className="receipt-qty-input"
                          type="number"
                          min="0"
                          max={item.receivedQty}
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
                      <td>
                        <strong className="receipt-accepted">
                          {Number(item.acceptedQty).toFixed(3)}
                        </strong>
                      </td>
                      <td>{Number(item.rate).toFixed(2)}</td>
                      <td>{Number(item.gstPercent).toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="receipt-form-card">
          <div className="receipt-section-title">
            <FileText size={21} />
            <div>
              <h2>Remarks and Summary</h2>
              <p>Review the receipt totals before saving.</p>
            </div>
          </div>

          <div className="receipt-remarks-summary">
            <div className="receipt-field">
              <label>Remarks</label>
              <textarea
                rows="5"
                placeholder="Enter remarks about received medicines..."
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
              />
            </div>

            <div className="receipt-summary-box">
              <div>
                <span>Total Accepted Quantity</span>
                <strong>{totals.acceptedQty.toFixed(3)}</strong>
              </div>
              <div>
                <span>Total Damaged Quantity</span>
                <strong>{totals.damagedQty.toFixed(3)}</strong>
              </div>
              <div>
                <span>Gross Amount</span>
                <strong>₹{totals.grossAmount.toFixed(2)}</strong>
              </div>
              <div>
                <span>GST Amount</span>
                <strong>₹{totals.taxAmount.toFixed(2)}</strong>
              </div>
              <div className="receipt-grand-total">
                <span>Net Receipt Amount</span>
                <strong>₹{totals.totalAmount.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </section>

        {error && <div className="receipt-form-error">{error}</div>}

        <div className="receipt-form-actions">
          <button
            type="button"
            className="receipt-secondary-btn"
            onClick={onBack}
          >
            Cancel
          </button>

          <button type="submit" className="receipt-primary-btn">
            <Save size={18} />
            Save Receipt
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateReceipt;
