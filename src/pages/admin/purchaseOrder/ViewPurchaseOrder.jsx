
import "../../../styles/purchaseOrder/ViewPurchaseOrder.css";

function ViewPurchaseOrder({ purchaseOrder = null, onBack }) {
  const po = purchaseOrder;

  if (!po) {
    return (
      <div className="po-page">
        <div className="po-review-card">
          <h3>Purchase Order Not Found</h3>
          <p>No purchase order details are available.</p>
          <button className="po-back-btn" onClick={onBack}>
            Back
          </button>
        </div>
      </div>
    );
  }

  const formatAmount = (amount) =>
    Number(amount || 0).toFixed(2);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="po-page po-view-page">
      <div className="po-view-toolbar no-print">
        <button className="po-back-btn" onClick={onBack}>
          Back
        </button>

        <button className="po-print-btn" onClick={handlePrint}>
          Print Purchase Order
        </button>
      </div>

      <div className="po-print-document">
        <div className="po-document-header">
          <div>
            <h1>MEDICARE</h1>
            <p>Medicine Retail Management System</p>
            <span>Purchase Order Document</span>
          </div>

          <div className="po-document-status">
            <span>Purchase Order</span>
            <strong>{po.poNo || "Not Available"}</strong>
            <span className="po-status-label">
              {po.poStatus || "Draft"}
            </span>
          </div>
        </div>

        <div className="po-document-divider" />

        <div className="po-document-info">
          <div>
            <h3>Supplier Details</h3>
            <p>
              <strong>Name:</strong>{" "}
              {po.supplierName || "Not Available"}
            </p>
            <p>
              <strong>Supplier ID:</strong>{" "}
              {po.supplierId || "Not Available"}
            </p>
          </div>

          <div>
            <h3>Order Details</h3>
            <p>
              <strong>PO Number:</strong> {po.poNo || "-"}
            </p>
            <p>
              <strong>PO Date:</strong> {po.poDate || "-"}
            </p>
            <p>
              <strong>Quotation Number:</strong>{" "}
              {po.quotationNo || "-"}
            </p>
          </div>
        </div>

        <div className="po-document-table-wrapper">
          <table className="po-document-table">
            <thead>
              <tr>
                <th>Sr.</th>
                <th>Medicine Name</th>
                <th>Qty</th>
                <th>Free Qty</th>
                <th>Rate</th>
                <th>Discount</th>
                <th>GST</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {(po.details || []).map((item, index) => (
                <tr key={item.poDetailId || item.productId || index}>
                  <td>{index + 1}</td>
                  <td>{item.productName || "-"}</td>
                  <td>{item.qty || 0}</td>
                  <td>{item.freeQty || 0}</td>
                  <td>₹{formatAmount(item.rate)}</td>
                  <td>{item.discountPercent || 0}%</td>
                  <td>{item.gstPercent || 0}%</td>
                  <td>₹{formatAmount(item.amount)}</td>
                </tr>
              ))}

              {(!po.details || po.details.length === 0) && (
                <tr>
                  <td colSpan="8">No medicine details found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="po-document-bottom">
          <div className="po-document-terms">
            <h3>Terms & Conditions</h3>

            {(po.termsAndConditions || []).map((term, index) => (
              <p key={term.poTcId || term.tcNo || index}>
                <strong>{term.tcNo || `${index + 1}.`}</strong>{" "}
                {term.tcDescription}
              </p>
            ))}

            {(!po.termsAndConditions ||
              po.termsAndConditions.length === 0) && (
              <p>No terms and conditions available.</p>
            )}

            <h3>Remarks</h3>
            <p>{po.poRemarks || "No remarks."}</p>
          </div>

          <div className="po-document-total">
            <div>
              <span>Gross Amount</span>
              <strong>₹{formatAmount(po.poGrossAmount)}</strong>
            </div>

            <div>
              <span>Discount</span>
              <strong>₹{formatAmount(po.poDiscountAmount)}</strong>
            </div>

            <div>
              <span>GST Amount</span>
              <strong>₹{formatAmount(po.poTaxAmount)}</strong>
            </div>

            <div>
              <span>Round Off</span>
              <strong>₹{formatAmount(po.poRoundOff)}</strong>
            </div>

            <div className="po-document-grand-total">
              <span>Grand Total</span>
              <strong>₹{formatAmount(po.poTotalAmount)}</strong>
            </div>
          </div>
        </div>

        <div className="po-document-footer">
          <p>Thank you for your business.</p>
          <div>
            <span>Authorized Signature</span>
            <div className="po-signature-line" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewPurchaseOrder;
