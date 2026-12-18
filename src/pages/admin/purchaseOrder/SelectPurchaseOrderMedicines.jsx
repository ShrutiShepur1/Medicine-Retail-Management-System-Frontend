
import { useState } from "react";
import "../../../styles/purchaseOrder/SelectPurchaseOrderMedicines.css";

function SelectPurchaseOrderMedicines({
  medicines = [],
  onBack,
  onNext,
}) {
  const [quantities, setQuantities] = useState({});

  const getRemainingQty = (medicine) =>
    Math.max(
      0,
      Number(medicine.quotedQty || 0) -
        Number(medicine.alreadyOrderedQty || 0)
    );

  const handleQuantityChange = (productId, value, remainingQty) => {
    if (value === "") {
      setQuantities((previous) => ({
        ...previous,
        [productId]: "",
      }));
      return;
    }

    const quantity = Math.max(
      0,
      Math.min(Number(value), remainingQty)
    );

    setQuantities((previous) => ({
      ...previous,
      [productId]: quantity,
    }));
  };

  const selectedMedicines = medicines
    .filter((medicine) => Number(quantities[medicine.productId] || 0) > 0)
    .map((medicine) => ({
      ...medicine,
      purchaseQty: Number(quantities[medicine.productId]),
    }));

  const totalItems = selectedMedicines.length;

  const totalQuantity = selectedMedicines.reduce(
    (sum, medicine) => sum + medicine.purchaseQty,
    0
  );

  const totalAmount = selectedMedicines.reduce(
    (sum, medicine) =>
      sum +
      medicine.purchaseQty *
        Number(medicine.rate || 0),
    0
  );

  const handleNext = () => {
    if (selectedMedicines.length === 0) {
      alert("Please select at least one medicine.");
      return;
    }

    onNext?.(selectedMedicines);
  };

  return (
    <div className="po-page">

      {/* HEADER */}
      <section className="po-heading">
        <div>
          <span className="po-eyebrow">PURCHASE MANAGEMENT</span>
          <h1>Select Purchase Order Medicines</h1>
          <p>Select medicines and enter your required purchase quantity.</p>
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

        <div className="po-step active">
          <span>2</span>
          <p>Select Medicines</p>
        </div>

        <div className="po-step-line"></div>

        <div className="po-step">
          <span>3</span>
          <p>Review & Submit</p>
        </div>

        <div className="po-step-line"></div>

        <div className="po-step">
          <span>4</span>
          <p>Confirmation</p>
        </div>
      </div>

      {/* MEDICINE TABLE */}
      <section className="po-card">
        <h2>Available Quotation Medicines</h2>
        <p>Select the required quantity from the available quotation.</p>

        {medicines.length === 0 ? (
          <div className="po-empty">
            <h3>No Medicines Available</h3>
            <p>Please go back and select a valid quotation.</p>
          </div>
        ) : (
          <div className="po-table-container">
            <table className="po-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Quoted Qty</th>
                  <th>Already Ordered</th>
                  <th>Remaining Qty</th>
                  <th>Rate</th>
                  <th>GST</th>
                  <th>Purchase Qty</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {medicines.map((medicine) => {
                  const remainingQty = getRemainingQty(medicine);
                  const purchaseQty = Number(
                    quantities[medicine.productId] || 0
                  );

                  const amount =
                    purchaseQty * Number(medicine.rate || 0);

                  return (
                    <tr key={medicine.productId}>
                      <td>
                        <strong>{medicine.productName}</strong>
                        <small className="po-product-id">
                          {medicine.productId}
                        </small>
                      </td>

                      <td>{medicine.quotedQty}</td>

                      <td>{medicine.alreadyOrderedQty}</td>

                      <td>
                        <span className="po-remaining-badge">
                          {remainingQty}
                        </span>
                      </td>

                      <td>₹{Number(medicine.rate).toFixed(2)}</td>

                      <td>{medicine.gstPercent}%</td>

                      <td>
                        <input
                          className="po-quantity"
                          type="number"
                          min="0"
                          max={remainingQty}
                          value={quantities[medicine.productId] ?? ""}
                          disabled={remainingQty === 0}
                          placeholder="0"
                          onChange={(e) =>
                            handleQuantityChange(
                              medicine.productId,
                              e.target.value,
                              remainingQty
                            )
                          }
                        />
                      </td>

                      <td>
                        <strong>₹{amount.toFixed(2)}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* SELECTED SUMMARY */}
      <section className="po-selected-summary">
        <div>
          <span>Selected Medicines</span>
          <h3>{totalItems}</h3>
        </div>

        <div>
          <span>Total Quantity</span>
          <h3>{totalQuantity}</h3>
        </div>

        <div>
          <span>Subtotal (before discount/GST)</span>
          <h3>
            ₹{totalAmount.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </h3>
        </div>
      </section>

      {/* ACTION BUTTONS */}
      <div className="po-form-actions">
        <button className="po-back-btn" onClick={onBack}>
          ← Previous
        </button>

        <button
          className="po-submit-btn"
          disabled={totalItems === 0}
          onClick={handleNext}
        >
          Next: Review Purchase Order →
        </button>
      </div>

    </div>
  );
}

export default SelectPurchaseOrderMedicines;
