
import {
  ArrowLeft,
  Printer,
  Pencil,
  PackageCheck,
} from "lucide-react";

import "../../../styles/receipt/ViewReceipt.css";

function ViewReceipt({ receipt, onBack, onEdit }) {
  if (!receipt) {
    return (
      <div className="view-receipt-page">
        <h2>Receipt not found</h2>
        <button className="receipt-secondary-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back
        </button>
      </div>
    );
  }

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(Number(value || 0));

  return (
    <div className="view-receipt-page">
      <div className="view-receipt-toolbar">
        <button className="receipt-secondary-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back to List
        </button>

        <div>
          <button className="receipt-secondary-btn" onClick={onEdit}>
            <Pencil size={17} /> Edit
          </button>
          <button
            className="receipt-primary-btn"
            onClick={() => window.print()}
          >
            <Printer size={17} /> Print Receipt
          </button>
        </div>
      </div>

      <div className="receipt-print-document">
        <div className="receipt-print-header">
          <div className="receipt-company-brand">
            <PackageCheck size={36} />
            <div>
              <h1>MEDICARE</h1>
              <p>Better Health · Brighter Tomorrow</p>
            </div>
          </div>
          <div className="receipt-document-title">
            <h2>GOODS RECEIPT NOTE</h2>
            <span>{receipt.status}</span>
          </div>
        </div>

        <div className="receipt-document-number">
          <div>
            <span>Receipt Number</span>
            <strong>{receipt.receiptNo}</strong>
          </div>
          <div>
            <span>Receipt Date</span>
            <strong>
              {receipt.receiptDate
                ? new Date(receipt.receiptDate).toLocaleDateString("en-IN")
                : "-"}
            </strong>
          </div>
          <div>
            <span>Purchase Order</span>
            <strong>{receipt.poNo}</strong>
          </div>
          <div>
            <span>Supplier Invoice</span>
            <strong>{receipt.invoiceNo}</strong>
          </div>
        </div>

        <div className="receipt-supplier-panel">
          <h3>Supplier Information</h3>
          <p>
            <strong>Supplier Name:</strong> {receipt.supplierName}
          </p>
          <p>
            <strong>Supplier ID:</strong> {receipt.supplierId || "-"}
          </p>
          <p>
            <strong>PO Date:</strong>{" "}
            {receipt.poDate
              ? new Date(receipt.poDate).toLocaleDateString("en-IN")
              : "-"}
          </p>
        </div>

        <h3 className="receipt-document-section-heading">
          Received Medicine Details
        </h3>

        <div className="receipt-document-table-wrapper">
          <table className="receipt-document-table">
            <thead>
              <tr>
                <th>Sr.</th>
                <th>Medicine Name</th>
                <th>Batch No.</th>
                <th>Ordered Qty</th>
                <th>Received Qty</th>
                <th>Damaged Qty</th>
                <th>Accepted Qty</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {(receipt.items || []).map((item, index) => (
                <tr key={item.productId}>
                  <td>{index + 1}</td>
                  <td>{item.productName}</td>
                  <td>{item.batchNo || "-"}</td>
                  <td>{Number(item.orderedQty || 0).toFixed(3)}</td>
                  <td>{Number(item.receivedQty || 0).toFixed(3)}</td>
                  <td>{Number(item.damagedQty || 0).toFixed(3)}</td>
                  <td>{Number(item.acceptedQty || 0).toFixed(3)}</td>
                  <td>{formatCurrency(item.rate)}</td>
                  <td>{formatCurrency(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="receipt-document-bottom">
          <div className="receipt-document-remarks">
            <h3>Remarks</h3>
            <p>{receipt.remarks || "No remarks."}</p>
          </div>

          <div className="receipt-document-totals">
            <div>
              <span>Accepted Quantity</span>
              <strong>
                {Number(receipt.totalAcceptedQty || 0).toFixed(3)}
              </strong>
            </div>
            <div>
              <span>Damaged Quantity</span>
              <strong>
                {Number(receipt.totalDamagedQty || 0).toFixed(3)}
              </strong>
            </div>
            <div>
              <span>Gross Amount</span>
              <strong>{formatCurrency(receipt.grossAmount)}</strong>
            </div>
            <div>
              <span>GST Amount</span>
              <strong>{formatCurrency(receipt.taxAmount)}</strong>
            </div>
            <div className="receipt-document-net">
              <span>Net Amount</span>
              <strong>{formatCurrency(receipt.totalAmount)}</strong>
            </div>
          </div>
        </div>

        <div className="receipt-document-signatures">
          <div>Received By</div>
          <div>Checked By</div>
          <div>Authorized Signature</div>
        </div>

        <p className="receipt-document-footer">
          MEDICARE · Goods Receipt Document
        </p>
      </div>
    </div>
  );
}

export default ViewReceipt;
