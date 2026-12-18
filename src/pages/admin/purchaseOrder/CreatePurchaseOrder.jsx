
import { useState } from "react";
import "../../../styles/purchaseOrder/CreatePurchaseOrder.css";

// ================= DUMMY QUOTATION DATA =================

const dummyQuotations = [
  {
    quotationNo: "QNO-2026-001",
    quotationDate: "2026-12-10",
    validTillDate: "2026-12-30",
    status: "Approved",
    customerId: "CUS001",
    retailerId: "RET001",
    distributorId: "DIS001",
    distributor: "ABC Pharma Distributors",
    medicines: [
      {
        productId: "MED001",
        productName: "Paracetamol 500mg",
        quotedQty: 100,
        alreadyOrderedQty: 20,
        rate: 25,
        discountPercent: 5,
        gstPercent: 12,
      },
      {
        productId: "MED002",
        productName: "Amoxicillin 500mg",
        quotedQty: 80,
        alreadyOrderedQty: 10,
        rate: 85,
        discountPercent: 2,
        gstPercent: 12,
      },
      {
        productId: "MED003",
        productName: "Vitamin C 1000mg",
        quotedQty: 60,
        alreadyOrderedQty: 0,
        rate: 120,
        discountPercent: 0,
        gstPercent: 5,
      },
    ],
  },

  {
    quotationNo: "QNO-2026-002",
    quotationDate: "2026-12-12",
    validTillDate: "2026-12-31",
    status: "Approved",
    customerId: "CUS002",
    retailerId: "RET002",
    distributorId: "DIS002",
    distributor: "XYZ Medical Distributors",
    medicines: [
      {
        productId: "MED004",
        productName: "Ibuprofen 400mg",
        quotedQty: 100,
        alreadyOrderedQty: 0,
        rate: 35,
        discountPercent: 5,
        gstPercent: 12,
      },
      {
        productId: "MED005",
        productName: "Cetirizine 10mg",
        quotedQty: 50,
        alreadyOrderedQty: 5,
        rate: 45,
        discountPercent: 3,
        gstPercent: 5,
      },
    ],
  },
];

// ================= CREATE PURCHASE ORDER =================

function CreatePurchaseOrder({ onNext, onCancel }) {
  const [quotationNo, setQuotationNo] = useState("");
  const [quotation, setQuotation] = useState(null);
  const [error, setError] = useState("");

  // Search quotation
  const handleFetchQuotation = () => {
    if (!quotationNo.trim()) {
      setQuotation(null);
      setError("Please enter quotation number.");
      return;
    }

    const foundQuotation = dummyQuotations.find(
      (item) =>
        item.quotationNo.toLowerCase() ===
        quotationNo.trim().toLowerCase()
    );

    if (!foundQuotation) {
      setQuotation(null);
      setError("Quotation not found. Please check the quotation number.");
      return;
    }

    setQuotation(foundQuotation);
    setError("");
  };

  // Continue to medicines page
  const handleNext = () => {
    if (!quotation) {
      setError("Please search and select a valid quotation.");
      return;
    }

    onNext?.(quotation);
  };

  return (
    <div className="po-page">

      {/* PAGE HEADER */}
      <section className="po-heading">
        <div>
          <span className="po-eyebrow">PURCHASE MANAGEMENT</span>
          <h1>Create Purchase Order</h1>
          <p>Enter quotation number to start a new purchase order.</p>
        </div>

        <button className="po-back-btn" onClick={onCancel}>
          ← Back
        </button>
      </section>

      {/* STEP INDICATOR */}
      <div className="po-step-card">

        <div className="po-step active">
          <span>1</span>
          <p>Quotation Details</p>
        </div>

        <div className="po-step-line"></div>

        <div className="po-step">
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

      {/* QUOTATION SEARCH */}
      <section className="po-card">

        <h2>Quotation Information</h2>

        <div className="po-quotation-search">

          <div className="po-field">
            <label>Quotation Number *</label>

            <input
              type="text"
              placeholder="Example: QNO-2026-001"
              value={quotationNo}
              onChange={(e) => {
                setQuotationNo(e.target.value);
                setQuotation(null);
                setError("");
              }}
            />
          </div>

          <button
            className="po-fetch-btn"
            onClick={handleFetchQuotation}
          >
            Search Quotation
          </button>

        </div>

        {error && (
          <p className="po-error-message">
            {error}
          </p>
        )}

        <p className="po-helper-text">
          Demo quotation numbers: QNO-2026-001, QNO-2026-002
        </p>

      </section>

      {/* QUOTATION DETAILS */}
      <section className="po-card">

        <h2>Quotation Details</h2>

        <div className="po-form-grid">

          <div className="po-field">
            <label>Quotation Date</label>
            <input
              type="text"
              readOnly
              placeholder="Fetched from quotation"
              value={quotation?.quotationDate || ""}
            />
          </div>

          <div className="po-field">
            <label>Valid Till Date</label>
            <input
              type="text"
              readOnly
              placeholder="Fetched from quotation"
              value={quotation?.validTillDate || ""}
            />
          </div>

          <div className="po-field">
            <label>Quotation Status</label>
            <input
              type="text"
              readOnly
              placeholder="Fetched from quotation"
              value={quotation?.status || ""}
            />
          </div>

        </div>

      </section>

      {/* RETAILER AND DISTRIBUTOR */}
      <section className="po-card">

        <h2>Retailer & Distributor Information</h2>

        <div className="po-form-grid">

          <div className="po-field">
            <label>Customer ID</label>
            <input
              type="text"
              readOnly
              value={quotation?.customerId || ""}
              placeholder="Fetched from quotation"
            />
          </div>

          <div className="po-field">
            <label>Distributor ID</label>
            <input
              type="text"
              readOnly
              value={quotation?.distributorId || ""}
              placeholder="Fetched from quotation"
            />
          </div>

          <div className="po-field">
            <label>Retailer ID</label>
            <input
              type="text"
              readOnly
              value={quotation?.retailerId || ""}
              placeholder="Fetched from quotation"
            />
          </div>

          <div className="po-field">
            <label>Distributor Name</label>
            <input
              type="text"
              readOnly
              value={quotation?.distributor || ""}
              placeholder="Fetched from quotation"
            />
          </div>

        </div>

      </section>

      {/* QUOTATION MEDICINE SUMMARY */}
      {quotation && (
        <section className="po-card">

          <h2>Quotation Medicine Summary</h2>

          <div className="po-table-container">
            <table className="po-table">

              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Quoted Qty</th>
                  <th>Already Ordered</th>
                  <th>Remaining Qty</th>
                  <th>Rate</th>
                </tr>
              </thead>

              <tbody>
                {quotation.medicines.map((medicine) => (
                  <tr key={medicine.productId}>
                    <td>{medicine.productName}</td>
                    <td>{medicine.quotedQty}</td>
                    <td>{medicine.alreadyOrderedQty}</td>
                    <td>
                      {medicine.quotedQty -
                        medicine.alreadyOrderedQty}
                    </td>
                    <td>₹{medicine.rate.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        </section>
      )}

      {/* ACTION BUTTONS */}
      <div className="po-form-actions">

        <button
          className="po-back-btn"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          className="po-submit-btn"
          disabled={!quotation}
          onClick={handleNext}
        >
          Next: Select Medicines →
        </button>

      </div>

    </div>
  );
}

export default CreatePurchaseOrder;
