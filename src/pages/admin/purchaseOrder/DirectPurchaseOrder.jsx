import { useEffect, useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Package,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import {
  getDirectSuppliers,
  getDirectProducts,
} from "../../../api/purchaseOrderApi";

import {
  calculateOrder,
  money,
} from "./PurchaseOrder";

import "../../../styles/purchaseOrder/DirectPurchaseOrder.css";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Unable to load data.";

const validId = (id) =>
  Number.isSafeInteger(Number(id)) &&
  Number(id) > 0;

const validPrice = (product) =>
  product.purchaseRate != null &&
  product.gstPercent != null &&
  Number.isFinite(Number(product.purchaseRate)) &&
  Number(product.purchaseRate) >= 0 &&
  Number.isFinite(Number(product.gstPercent)) &&
  Number(product.gstPercent) >= 0 &&
  Number(product.gstPercent) <= 100;

function DirectPurchaseOrder({
  initialSupplierId,
  initialItems = [],
  onBack,
  onNext,
}) {
  // STATE MANAGEMENT

  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);

  const [supplierId, setSupplierId] = useState(
    String(initialSupplierId ?? "")
  );

  const [productId, setProductId] = useState("");
  const [search, setSearch] = useState("");

  const [items, setItems] = useState(initialItems);

  const [supplierLoading, setSupplierLoading] =
    useState(true);

  const [productLoading, setProductLoading] =
    useState(true);

  const [supplierError, setSupplierError] =
    useState("");

  const [productError, setProductError] =
    useState("");

  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // FETCH SUPPLIERS FROM BACKEND

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    setSupplierLoading(true);
    setSupplierError("");

    getDirectSuppliers(controller.signal)
      .then((data) => {
        if (active) {
          setSuppliers(data);
        }
      })
      .catch((err) => {
        if (active) {
          setSuppliers([]);
          setSupplierError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) {
          setSupplierLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [reload]);

  // FETCH AND SEARCH PRODUCTS FROM BACKEND

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    setProductLoading(true);
    setProductError("");

    const timer = setTimeout(() => {
      getDirectProducts(
        search.trim(),
        controller.signal
      )
        .then((data) => {
          if (active) {
            setProducts(data);
          }
        })
        .catch((err) => {
          if (active) {
            setProducts([]);
            setProductError(getErrorMessage(err));
          }
        })
        .finally(() => {
          if (active) {
            setProductLoading(false);
          }
        });
    }, search ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, reload]);

  // SELECTED SUPPLIER AND PRODUCT

  const supplier = suppliers.find(
    (item) =>
      String(item.supplierId) === supplierId
  );

  const product = products.find(
    (item) =>
      String(item.productId) === productId
  );

  const selectedIds = new Set(
    items.map((item) => String(item.productId))
  );

  // PURCHASE CALCULATIONS

  const totals = calculateOrder(items);

  // ADD PRODUCT

  const addProduct = () => {
    setError("");

    if (!supplier || !validId(supplier.supplierId)) {
      setError("Please select a valid supplier.");
      return;
    }

    if (
      productLoading ||
      productError ||
      !product ||
      !validId(product.productId)
    ) {
      setError("Please select an available product.");
      return;
    }

    if (!validPrice(product)) {
      setError(
        "Purchase rate or GST is not configured."
      );
      return;
    }

    if (selectedIds.has(productId)) {
      setError("Product already added.");
      return;
    }

    setItems((previous) => {

      if (
        previous.some(
          (item) =>
            String(item.productId) === productId
        )
      ) {
        return previous;
      }

      return [
        ...previous,
        {
          quotationDetailId: null,

          productId: Number(product.productId),

          productCode: product.productCode,

          productName: product.productName,

          purchaseQty: 1,

          freeQty: 0,

          rate: Number(product.purchaseRate),

          gstPercent: Number(product.gstPercent),

          discountPercent: 0,
        },
      ];
    });

    setProductId("");
  };

  // UPDATE PRODUCT DETAILS

  const changeItem = (id, field, value) => {
    setItems((previous) =>
      previous.map((item) =>
        item.productId === id
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );

    setError("");
  };

  // REMOVE PRODUCT

  const removeProduct = (id) => {
    setItems((previous) =>
      previous.filter(
        (item) => item.productId !== id
      )
    );
  };

  // REVIEW PURCHASE ORDER

  const reviewOrder = (event) => {
    event.preventDefault();

    if (
      !supplier ||
      !validId(supplier.supplierId) ||
      supplierLoading ||
      supplierError
    ) {
      setError("Please select a valid supplier.");
      return;
    }

    if (!items.length) {
      setError("Add at least one product.");
      return;
    }

    const valid = items.every(
      (item) =>
        validId(item.productId) &&
        Number.isSafeInteger(
          Number(item.purchaseQty)
        ) &&
        Number(item.purchaseQty) > 0 &&
        item.freeQty !== "" &&
        Number.isSafeInteger(
          Number(item.freeQty)
        ) &&
        Number(item.freeQty) >= 0 &&
        item.discountPercent !== "" &&
        Number.isFinite(
          Number(item.discountPercent)
        ) &&
        Number(item.discountPercent) >= 0 &&
        Number(item.discountPercent) <= 100 &&
        /^\d+(\.\d{1,2})?$/.test(
          String(item.discountPercent)
        ) &&
        validPrice({
          purchaseRate: item.rate,
          gstPercent: item.gstPercent,
        })
    );

    if (!valid) {
      setError(
        "Please check quantity, free quantity, discount, rate and GST."
      );
      return;
    }

    onNext(
      supplier,
      items.map((item) => ({
        ...item,

        purchaseQty: Number(
          item.purchaseQty
        ),

        freeQty: Number(item.freeQty),

        discountPercent: Number(
          item.discountPercent
        ),
      }))
    );
  };

  return (
    <div className="po-page po-direct-page">

      {/* HEADER */}

      <header className="po-heading">
        <div>
          <h1>Direct Purchase Order</h1>

          <p>
            Create a purchase order without quotation.
          </p>
        </div>

        <button
          type="button"
          className="po-back-btn"
          onClick={onBack}
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </header>

      {/* ERROR MESSAGE */}

      {(supplierError || productError || error) && (
        <div
          className="po-alert po-alert-error"
          role="alert"
        >
          {supplierError || productError || error}

          {(supplierError || productError) && (
            <button
              type="button"
              className="po-btn"
              onClick={() =>
                setReload((previous) => previous + 1)
              }
            >
              Retry
            </button>
          )}
        </div>
      )}

      <form onSubmit={reviewOrder}>

        {/* SUPPLIER DETAILS */}

        <section className="po-card">

          <h2>
            <Building2 size={22} />
            Supplier Details
          </h2>

          <div className="po-field">

            <label htmlFor="directSupplier">
              Select Supplier *
            </label>

            <select
              id="directSupplier"
              required
              value={supplierId}
              disabled={
                supplierLoading || !!supplierError
              }
              onChange={(event) => {
                setSupplierId(event.target.value);
                setError("");
              }}
            >
              <option value="">
                {supplierLoading
                  ? "Loading suppliers..."
                  : "Select Supplier"}
              </option>

              {suppliers.map((item) => (
                <option
                  key={item.supplierId}
                  value={String(item.supplierId)}
                >
                  {item.supplierName} — ID {item.supplierId}
                </option>
              ))}

            </select>

            {!supplierLoading &&
              !supplierError &&
              suppliers.length === 0 && (
                <p className="po-empty">
                  No active suppliers found.
                </p>
              )}

          </div>

        </section>

        {/* SEARCH PRODUCTS */}

        <section className="po-card">

          <h2>
            <Package size={22} />
            Add Products
          </h2>

          <div className="po-direct-search">

            <div className="po-field">

              <label htmlFor="directSearch">
                <Search size={16} />
                Search Product
              </label>

              <input
                id="directSearch"
                type="search"
                placeholder="Enter product name or code..."
                value={search}
                maxLength={150}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setProductId("");
                  setError("");
                }}
              />

            </div>

            <button
              type="button"
              className="po-btn"
              onClick={() => {
                setSearch("");
                setProductId("");
                setError("");
              }}
            >
              All Products
            </button>

          </div>

          <div className="po-direct-add">

            <div className="po-field">

              <label htmlFor="directProduct">
                Select Product
              </label>

              <select
                id="directProduct"
                value={productId}
                disabled={
                  productLoading || !!productError
                }
                onChange={(event) => {
                  setProductId(event.target.value);
                  setError("");
                }}
              >

                <option value="">
                  {productLoading
                    ? "Loading products..."
                    : "Select Product"}
                </option>

                {products.map((item) => (
                  <option
                    key={item.productId}
                    value={String(item.productId)}
                    disabled={
                      selectedIds.has(
                        String(item.productId)
                      ) || !validPrice(item)
                    }
                  >
                    {item.productName} -
                    {" "}
                    {item.productCode ||
                      `ID ${item.productId}`}
                    {" "}
                    {selectedIds.has(
                      String(item.productId)
                    )
                      ? "(Added)"
                      : !validPrice(item)
                        ? "(Rate/GST not configured)"
                        : money(item.purchaseRate)}
                  </option>
                ))}

              </select>

              {!productLoading && !productError && (
                <span className="po-direct-muted">
                  {products.length} products available
                </span>
              )}

            </div>

            <button
              type="button"
              className="po-primary-btn"
              onClick={addProduct}
              disabled={
                !supplier ||
                !product ||
                productLoading ||
                !!productError ||
                selectedIds.has(productId) ||
                !validPrice(product)
              }
            >
              <Plus size={18} />
              Add Product
            </button>

          </div>

          {product && validPrice(product) && (
            <p className="po-direct-muted">
              Purchase Rate: {money(product.purchaseRate)}
              {" | "}
              GST: {product.gstPercent}%
            </p>
          )}

        </section>

        {/* SELECTED PRODUCTS */}

        <section className="po-card">

          <h2>
            Selected Products ({items.length})
          </h2>

          {!items.length ? (

            <div className="po-empty">
              No products added.
            </div>

          ) : (

            <div className="po-table-container">

              <table className="po-table po-direct-table">

                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Free Qty</th>
                    <th>Rate</th>
                    <th>Discount %</th>
                    <th>GST %</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {items.map((item, index) => (

                    <tr key={item.productId}>

                      <td>
                        <strong>
                          {item.productName}
                        </strong>

                        <small>
                          {item.productCode}
                        </small>
                      </td>

                      <td>
                        <input
                          required
                          type="number"
                          min="1"
                          step="1"
                          aria-label={`Quantity for ${item.productName}`}
                          value={item.purchaseQty}
                          onChange={(event) =>
                            changeItem(
                              item.productId,
                              "purchaseQty",
                              event.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          required
                          type="number"
                          min="0"
                          step="1"
                          aria-label={`Free quantity for ${item.productName}`}
                          value={item.freeQty}
                          onChange={(event) =>
                            changeItem(
                              item.productId,
                              "freeQty",
                              event.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        {money(item.rate)}
                      </td>

                      <td>
                        <input
                          required
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          aria-label={`Discount for ${item.productName}`}
                          value={item.discountPercent}
                          onChange={(event) =>
                            changeItem(
                              item.productId,
                              "discountPercent",
                              event.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        {item.gstPercent}%
                      </td>

                      <td>
                        {money(
                          totals.details[index]?.amount
                        )}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="po-direct-remove"
                          aria-label={`Remove ${item.productName}`}
                          onClick={() =>
                            removeProduct(item.productId)
                          }
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* PURCHASE SUMMARY */}

        <div className="po-summary-grid">

          {[
            ["Gross Amount", totals.poGrossAmount],
            ["Discount", totals.poDiscountAmount],
            ["GST Amount", totals.poTaxAmount],
            ["Estimated Total", totals.poTotalAmount],
          ].map(([label, value]) => (

            <div
              className="po-summary-card"
              key={label}
            >
              <span>{label}</span>
              <strong>{money(value)}</strong>
            </div>

          ))}

        </div>

        {/* ACTIONS */}

        <div className="po-actions">

          <button
            type="button"
            className="po-back-btn"
            onClick={onBack}
          >
            Back
          </button>

          <button
            type="submit"
            className="po-primary-btn"
            disabled={
              !supplier ||
              supplierLoading ||
              !!supplierError ||
              !items.length
            }
          >
            Review Purchase Order
            <ArrowRight size={18} />
          </button>

        </div>

      </form>

    </div>
  );
}

export default DirectPurchaseOrder;