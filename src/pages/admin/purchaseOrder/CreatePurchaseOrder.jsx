import { useState } from "react";

import {
  Search,
  ArrowLeft,
  ArrowRight,
  FileText,
  Building2,
  Store,
  Pill,
  CheckCircle,
} from "lucide-react";

import { getQuotationByNo } from "../../../api/quotationApi";
import { money, formatDate } from "./PurchaseOrder";

import "../../../styles/purchaseOrder/CreatePurchaseOrder.css";

function CreatePurchaseOrder({
  initialQuotation,
  onNext,
  onCancel,
}) {
  const [quotationNo, setQuotationNo] = useState(
    initialQuotation?.quotationNo ?? ""
  );

  const [quotation, setQuotation] = useState(
    initialQuotation ?? null
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchQuotation = async (event) => {
    event.preventDefault();

    if (!quotationNo.trim()) {
      setError("Please enter quotation number.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setQuotation(null);

      const data = await getQuotationByNo(
        quotationNo.trim()
      );

      if (!data?.quotationId) {
        throw new Error("Quotation not found.");
      }

      if (data.status !== "Approved") {
        throw new Error("Quotation is not approved.");
      }

      const medicines = (data.medicines ?? []).map(
        (item) => ({
          ...item,
          quotedQty: Number(item.quotedQty ?? 0),
          alreadyOrderedQty: Number(
            item.alreadyOrderedQty ?? 0
          ),
          remainingQty: Math.max(
            0,
            Number(item.quotedQty ?? 0) -
            Number(item.alreadyOrderedQty ?? 0)
          ),
        })
      );

      setQuotation({
        ...data,
        medicines,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to fetch quotation."
      );
    } finally {
      setLoading(false);
    }
  };

  const medicines = quotation?.medicines ?? [];

  const available = medicines.filter(
    (item) => item.remainingQty > 0
  );

  const total = (key) =>
    medicines.reduce(
      (sum, item) => sum + Number(item[key] ?? 0),
      0
    );

  const field = (label, value) => (
    <div className="po-field">
      <label>{label}</label>
      <input
        readOnly
        aria-label={label}
        value={value ?? "Not available"}
      />
    </div>
  );

  return (
    <div className="po-page po-create-page">

      <header className="po-heading">
        <div>
          <span className="po-eyebrow">
            MEDICARE / PURCHASE MANAGEMENT
          </span>

          <h1>Create Purchase Order</h1>

          <p>
            Create a purchase order from an approved quotation.
          </p>
        </div>

        <button className="po-back-btn" onClick={onCancel}>
          <ArrowLeft size={18} />
          Back to Orders
        </button>
      </header>

      <div className="po-progress">
        {["Quotation", "Medicines", "Review", "Complete"]
          .map((step, index) => (
            <div
              key={step}
              className={
                index === 0
                  ? "po-step po-step-active"
                  : "po-step"
              }
            >
              <div className="po-step-number">
                {index + 1}
              </div>
              {step}
            </div>
          ))}
      </div>

      <section className="po-card">
        <h2><Search size={22} /> Search Quotation</h2>

        <form
          className="po-search-form"
          onSubmit={searchQuotation}
        >
          <div className="po-field">
            <label htmlFor="quotationNo">
              Quotation Number
            </label>

            <input
              id="quotationNo"
              placeholder="Enter quotation number"
              value={quotationNo}
              disabled={loading}
              onChange={(e) => {
                setQuotationNo(e.target.value);
                setQuotation(null);
                setError("");
              }}
            />
          </div>

          <button
            className="po-primary-btn"
            type="submit"
            disabled={loading}
          >
            <Search size={18} />
            {loading ? "Searching..." : "Search Quotation"}
          </button>
        </form>

        {error && (
          <div className="po-alert po-alert-error">
            {error}
          </div>
        )}

        {quotation && (
          <div className="po-alert po-alert-success">
            <CheckCircle size={16} />
            {" "}Approved quotation fetched successfully.
          </div>
        )}
      </section>

      {quotation && (
        <>
          <div className="po-summary-grid">
            <div className="po-summary-card">
              <span>Total Quoted Quantity</span>
              <strong>{total("quotedQty")}</strong>
            </div>

            <div className="po-summary-card">
              <span>Already Ordered</span>
              <strong>{total("alreadyOrderedQty")}</strong>
            </div>

            <div className="po-summary-card">
              <span>Remaining Quantity</span>
              <strong className="po-green">
                {total("remainingQty")}
              </strong>
            </div>
          </div>

          <section className="po-card">
            <h2><FileText /> Quotation Information</h2>

            <div className="po-form-grid">
              {field("Quotation ID", quotation.quotationId)}
              {field("Quotation Number", quotation.quotationNo)}
              {field("Quotation Date", formatDate(quotation.quotationDate))}
              {field("Valid Till", formatDate(quotation.validTillDate))}
              {field("Status", quotation.status)}
              {field("Customer Name", quotation.customerName)}
            </div>
          </section>

          <section className="po-card">
            <h2><Building2 /> Supplier Details</h2>

            <div className="po-form-grid">
              {field("Supplier ID", quotation.distributorId)}
              {field("Supplier Name", quotation.distributor)}
              {field("Contact Number", quotation.contactNumber)}
              {field("Email", quotation.email)}
              {field("GST Number", quotation.gstin)}
            </div>
          </section>

          <section className="po-card">
            <h2><Store /> Retailer Details</h2>

            <div className="po-form-grid">
              {field("Retailer ID", quotation.retailerId)}
              {field("Retailer Name", quotation.retailer)}
              {field("Billing Address", quotation.billingAddress)}
              {field("Shipping Address", quotation.shippingAddress)}
            </div>
          </section>

          <section className="po-card">
            <h2><Pill /> Quotation Medicines</h2>

            <div className="po-product-grid">
              {medicines.map((item) => (
                <article
                  className="po-product-card"
                  key={item.quotationDetailId}
                >
                  <div className="po-product-header">
                    <div className="po-product-icon">
                      <Pill size={28} />
                    </div>

                    <div>
                      <h3>{item.productName}</h3>
                      <p>{item.productCode}</p>
                    </div>
                  </div>

                  <div className="po-product-stats">
                    <div>
                      <span>Quoted</span>
                      <strong>{item.quotedQty}</strong>
                    </div>

                    <div>
                      <span>Ordered</span>
                      <strong>{item.alreadyOrderedQty}</strong>
                    </div>

                    <div>
                      <span>Remaining</span>
                      <strong className="po-green">
                        {item.remainingQty}
                      </strong>
                    </div>
                  </div>

                  <div className="po-product-prices">
                    <div>
                      <span>Rate</span>
                      <strong>{money(item.rate)}</strong>
                    </div>

                    <div>
                      <span>MRP</span>
                      <strong>{money(item.mrp)}</strong>
                    </div>

                    <div>
                      <span>GST</span>
                      <strong>{item.gstPercent}%</strong>
                    </div>
                  </div>

                  <span className="po-status">
                    {item.remainingQty > 0
                      ? "Available to Order"
                      : "Fully Ordered"}
                  </span>
                </article>
              ))}
            </div>

            {!medicines.length && (
              <div className="po-empty">
                No medicines found.
              </div>
            )}
          </section>
        </>
      )}

      <div className="po-actions">
        <button className="po-back-btn" onClick={onCancel}>
          Cancel
        </button>

        <button
          className="po-primary-btn"
          disabled={!quotation || !available.length || loading}
          onClick={() =>
            onNext({
              ...quotation,
              medicines: available,
            })
          }
        >
          Next: Select Medicines
          <ArrowRight size={18} />
        </button>
      </div>

    </div>
  );
}

export default CreatePurchaseOrder;