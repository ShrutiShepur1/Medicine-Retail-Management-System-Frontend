import { ArrowLeft, Printer, Pencil } from "lucide-react";

import { money, formatDate } from "./PurchaseOrder";

import "../../../styles/purchaseOrder/ViewPurchaseOrder.css";

function ViewPurchaseOrder({
  purchaseOrder,
  onBack,
  onEdit,
}) {
  const order = purchaseOrder;

  const items = order.details ?? order.medicines ?? [];

  return (
    <div className="po-page po-view-page">

      <header className="po-heading po-no-print">
        <div>
          <span className="po-eyebrow">
            PURCHASE ORDER DOCUMENT
          </span>
          <h1>View Purchase Order</h1>
          <p>{order.poNo}</p>
        </div>

        <button className="po-back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Back
        </button>
      </header>

      <article className="po-card po-slip">

        <div className="po-slip-header">
          <h1>MEDICARE</h1>
          <p>Better Health · Brighter Tomorrow</p>
          <h2>Purchase Order</h2>
        </div>

        <div className="po-slip-info">
          {[
            ["PO Number", order.poNo],
            ["Quotation Number", order.quotationNo],
            ["Date", formatDate(order.poDate)],
            ["Supplier", order.supplierName],
            ["Supplier ID", order.supplierId],
            ["Status", order.status ?? order.poStatus],
          ].map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{value ?? "—"}</strong>
            </div>
          ))}
        </div>

        <div className="po-table-container">
          <table className="po-table">
            <thead>
              <tr>
                <th>Sr.</th>
                <th>Medicine</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>GST</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{item.productName}</td>
                  <td>{item.qty ?? item.purchaseQty}</td>
                  <td>{money(item.rate)}</td>
                  <td>{item.gstPercent}%</td>
                  <td>{money(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="po-slip-total">
          {[
            ["Gross Amount", order.poGrossAmount],
            ["Discount", order.poDiscountAmount],
            ["Tax Amount", order.poTaxAmount],
            ["Round Off", order.poRoundOff],
            ["Grand Total", order.poTotalAmount],
          ].map(([label, value]) => (
            <div className="po-total-row" key={label}>
              <span>{label}</span>
              <strong>{money(value)}</strong>
            </div>
          ))}
        </div>

        <div className="po-slip-remarks">
          <h3>Remarks</h3>
          <p>{order.poRemarks || "—"}</p>

          <h3>Terms & Conditions</h3>

          {(order.termsAndConditions ?? []).map(
            (term, index) => (
              <p key={index}>
                {index + 1}. {
                  typeof term === "string"
                    ? term
                    : term.tcDescription
                }
              </p>
            )
          )}
        </div>

        <div className="po-slip-footer">
          <span>Prepared By: __________________</span>
          <span>Authorized Signature: __________________</span>
        </div>

      </article>

      <div className="po-actions po-no-print">
        <button
          className="po-btn"
          disabled={order.status !== "Draft"}
          onClick={onEdit}
        >
          <Pencil size={18} />
          Edit Order
        </button>

        <button
          className="po-primary-btn"
          onClick={() => window.print()}
        >
          <Printer size={18} />
          Print Purchase Order
        </button>
      </div>

    </div>
  );
}

export default ViewPurchaseOrder;