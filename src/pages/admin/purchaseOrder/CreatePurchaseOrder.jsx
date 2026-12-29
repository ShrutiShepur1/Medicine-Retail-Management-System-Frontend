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

  // SEARCH QUOTATION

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

      if (!data?.flag || !data?.quotation?.quotationId) {
        throw new Error(
          data?.message || "Quotation not found."
        );
      }

      const quotationData = data.quotation;

      if (quotationData.status !== "Approved") {
        throw new Error("Quotation is not approved.");
      }

      if (
        quotationData.validTillDate &&
        new Date(quotationData.validTillDate) <
          new Date(new Date().toDateString())
      ) {
        throw new Error("Quotation has expired.");
      }

      // MAP PRODUCTS

      const medicines = (data.products ?? []).map(
        (item) => {
          const quotedQty = Number(
            item.quantity ?? 0
          );

          const alreadyOrderedQty = Number(
            item.alreadyOrderedQty ?? 0
          );

          return {
            ...item,

            quotedQty,

            alreadyOrderedQty,

            remainingQty: Math.max(
              0,
              quotedQty - alreadyOrderedQty
            ),
          };
        }
      );

      setQuotation({
        ...quotationData,

        medicines,

        retailer: quotationData.customerName,

        contactNumber: quotationData.mobileNo,

        email: quotationData.emailId,
      });

    } catch (err) {
      console.error("Quotation Search Error:", err);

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
    (item) => Number(item.remainingQty) > 0
  );

  const total = (key) =>
    medicines.reduce(
      (sum, item) => sum + Number(item[key] ?? 0),
      0
    );

  // NEXT PAGE HANDLER

  const handleNext = () => {
    setError("");

    console.log("Next button clicked");

    if (loading) return;

    if (!quotation) {
      setError("Please search quotation first.");
      return;
    }

    if (!available.length) {
      setError("No medicines available to order.");
      return;
    }

    if (typeof onNext !== "function") {
      setError("Next page navigation is not configured.");

      console.error(
        "onNext function is missing in PurchaseOrder.jsx"
      );

      return;
    }

    const nextQuotation = {
      ...quotation,
      medicines: available,
    };

    console.log("Selected Quotation:", nextQuotation);
    console.log("Available Medicines:", available);

    try {
      onNext(nextQuotation);
    } catch (err) {
      console.error("Navigation Error:", err);
      setError(err.message || "Unable to open next page.");
    }
  };

  // READ ONLY FIELD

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

      {/* PAGE HEADER */}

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

        <button
          type="button"
          className="po-back-btn"
          onClick={onCancel}
        >
          <ArrowLeft size={18} />
          Back to Orders
        </button>
      </header>

      {/* PROGRESS STEPS */}

      <div className="po-progress">
        {[
          "Quotation",
          "Medicines",
          "Review",
          "Complete",
        ].map((step, index) => (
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

      {/* SEARCH QUOTATION */}

      <section className="po-card">

        <h2>
          <Search size={22} />
          Search Quotation
        </h2>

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

            {loading
              ? "Searching..."
              : "Search Quotation"}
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
            Approved quotation fetched successfully.
          </div>
        )}

      </section>

      {quotation && (
        <>

          {/* QUANTITY SUMMARY */}

          <div className="po-summary-grid">

            <div className="po-summary-card">
              <span>Total Quoted Quantity</span>
              <strong>{total("quotedQty")}</strong>
            </div>

            <div className="po-summary-card">
              <span>Already Ordered</span>

              <strong>
                {total("alreadyOrderedQty")}
              </strong>
            </div>

            <div className="po-summary-card">
              <span>Remaining Quantity</span>

              <strong className="po-green">
                {total("remainingQty")}
              </strong>
            </div>

          </div>

          {/* QUOTATION INFORMATION */}

          <section className="po-card">

            <h2>
              <FileText />
              Quotation Information
            </h2>

            <div className="po-form-grid">

              {field(
                "Quotation ID",
                quotation.quotationId
              )}

              {field(
                "Quotation Number",
                quotation.quotationNo
              )}

              {field(
                "Quotation Date",
                formatDate(quotation.quotationDate)
              )}

              {field(
                "Valid Till",
                formatDate(quotation.validTillDate)
              )}

              {field("Status", quotation.status)}

              {field(
                "Customer Name",
                quotation.customerName
              )}

            </div>

          </section>

          {/* SUPPLIER DETAILS */}

          <section className="po-card">

            <h2>
              <Building2 />
              Supplier Details
            </h2>

            <div className="po-form-grid">

              {field(
                "Supplier ID",
                quotation.distributorId
              )}

              {field(
                "Supplier Name",
                quotation.distributor
              )}

              {field(
                "Contact Number",
                quotation.distributorMobileNo
              )}

              {field(
                "Email",
                quotation.distributorEmail
              )}

              {field(
                "GST Number",
                quotation.distributorGstin
              )}

            </div>

          </section>

          {/* RETAILER DETAILS */}

          <section className="po-card">

            <h2>
              <Store />
              Retailer Details
            </h2>

            <div className="po-form-grid">

              {field(
                "Retailer ID",
                quotation.retailerId
              )}

              {field(
                "Retailer Name",
                quotation.customerName
              )}

              {field(
                "Contact Person",
                quotation.contactPerson
              )}

              {field(
                "Mobile Number",
                quotation.mobileNo
              )}

              {field(
                "Email",
                quotation.emailId
              )}

              {field(
                "Billing Address",
                quotation.billingAddress
              )}

              {field(
                "Shipping Address",
                quotation.shippingAddress
              )}

            </div>

          </section>

          {/* QUOTATION MEDICINES */}

          <section className="po-card">

            <h2>
              <Pill />
              Quotation Medicines
            </h2>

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

                      <strong>
                        {item.quotedQty}
                      </strong>
                    </div>

                    <div>
                      <span>Ordered</span>

                      <strong>
                        {item.alreadyOrderedQty}
                      </strong>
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

                      <strong>
                        {money(item.rate)}
                      </strong>
                    </div>

                    <div>
                      <span>MRP</span>

                      <strong>
                        {money(item.mrp)}
                      </strong>
                    </div>

                    <div>
                      <span>GST</span>

                      <strong>
                        {item.gstPercent}%
                      </strong>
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

      {/* NAVIGATION ERROR */}

      {error && quotation && (
        <div className="po-alert po-alert-error">
          {error}
        </div>
      )}

      {/* PAGE ACTIONS */}

      <div className="po-actions">

        <button
          type="button"
          className="po-back-btn"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          type="button"
          className="po-primary-btn"
          disabled={
            !quotation ||
            available.length === 0 ||
            loading
          }
          onClick={handleNext}
        >
          Next: Select Medicines

          <ArrowRight size={18} />
        </button>

      </div>

    </div>
  );
}

export default CreatePurchaseOrder;