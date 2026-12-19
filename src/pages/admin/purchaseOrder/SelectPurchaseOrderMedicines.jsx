import { useState } from "react";
import { ArrowLeft, ArrowRight, Pill } from "lucide-react";

import { money, calculateOrder } from "./PurchaseOrder";

import "../../../styles/purchaseOrder/SelectPurchaseOrderMedicines.css";

function SelectPurchaseOrderMedicines({
  quotation,
  medicines = [],
  selectedMedicines = [],
  onBack,
  onNext,
}) {
  const [quantities, setQuantities] = useState(() =>
    Object.fromEntries(
      selectedMedicines.map((item) => [
        item.quotationDetailId,
        item.purchaseQty,
      ])
    )
  );

  const changeQuantity = (item, value) => {
    if (value === "") {
      setQuantities((prev) => ({
        ...prev,
        [item.quotationDetailId]: "",
      }));
      return;
    }

    const qty = Number(value);

    if (!Number.isFinite(qty)) return;

    setQuantities((prev) => ({
      ...prev,
      [item.quotationDetailId]: Math.max(
        0,
        Math.min(qty, Number(item.remainingQty))
      ),
    }));
  };

  const selected = medicines
    .map((item) => ({
      ...item,
      purchaseQty: Number(
        quantities[item.quotationDetailId] ?? 0
      ),
    }))
    .filter((item) => item.purchaseQty > 0);

  const totals = calculateOrder(selected);

  return (
    <div className="po-page po-select-page">

      <header className="po-heading">
        <div>
          <span className="po-eyebrow">
            STEP 02 / MEDICINE SELECTION
          </span>
          <h1>Select Medicines</h1>
          <p>Quotation: {quotation?.quotationNo}</p>
        </div>

        <button className="po-back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Back
        </button>
      </header>

      <div className="po-progress">
        {["Quotation", "Medicines", "Review", "Complete"]
          .map((step, index) => (
            <div
              key={step}
              className={`po-step ${index <= 1 ? "po-step-active" : ""}`}
            >
              <div className="po-step-number">{index + 1}</div>
              {step}
            </div>
          ))}
      </div>

      <section className="po-card">
        <h2><Pill /> Available Medicines</h2>

        <div className="po-table-container">
          <table className="po-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quoted</th>
                <th>Ordered</th>
                <th>Remaining</th>
                <th>Rate</th>
                <th>GST</th>
                <th>Purchase Qty</th>
                <th>Gross Amount</th>
              </tr>
            </thead>

            <tbody>
              {medicines.map((item) => {
                const qty = Number(
                  quantities[item.quotationDetailId] ?? 0
                );

                return (
                  <tr key={item.quotationDetailId}>
                    <td>
                      <strong>{item.productName}</strong>
                      <small className="po-product-code">
                        {item.productCode}
                      </small>
                    </td>

                    <td>{item.quotedQty}</td>
                    <td>{item.alreadyOrderedQty}</td>
                    <td className="po-green">{item.remainingQty}</td>
                    <td>{money(item.rate)}</td>
                    <td>{item.gstPercent}%</td>

                    <td>
                      <input
                        className="po-quantity"
                        aria-label={`Quantity for ${item.productName}`}
                        type="number"
                        min="0"
                        max={item.remainingQty}
                        step="0.001"
                        value={
                          quantities[item.quotationDetailId] ?? ""
                        }
                        placeholder="0"
                        onChange={(e) =>
                          changeQuantity(item, e.target.value)
                        }
                      />
                    </td>

                    <td>{money(qty * Number(item.rate))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="po-summary-grid">
        <div className="po-summary-card">
          <span>Selected Medicines</span>
          <strong>{selected.length}</strong>
        </div>

        <div className="po-summary-card">
          <span>Total Quantity</span>
          <strong>
            {selected.reduce(
              (sum, item) => sum + item.purchaseQty,
              0
            )}
          </strong>
        </div>

        <div className="po-summary-card">
          <span>Estimated Total</span>
          <strong>{money(totals.poTotalAmount)}</strong>
        </div>
      </div>

      <div className="po-actions">
        <button className="po-back-btn" onClick={onBack}>
          Back
        </button>

        <button
          className="po-primary-btn"
          disabled={!selected.length}
          onClick={() => onNext(selected)}
        >
          Review Purchase Order
          <ArrowRight size={18} />
        </button>
      </div>

    </div>
  );
}

export default SelectPurchaseOrderMedicines;