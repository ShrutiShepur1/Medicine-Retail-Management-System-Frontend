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
  getSupplierProducts,
} from "../../../api/purchaseOrderApi";

import { money } from "./PurchaseOrder";

import {
  validId,
  validQuantity,
  validCatalogProduct,
  buildDirectItem,
  calculateDirectOrder,
} from "./directPurchaseUtils.jsx";

import "../../../styles/purchaseOrder/DirectPurchaseOrder.css";

function DirectPurchaseOrder({
  initialSupplierId,
  initialItems = [],
  onBack,
  onNext,
}) {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);

  const [supplierId, setSupplierId] = useState(
    String(initialSupplierId ?? "")
  );

  const [catalogSupplierId, setCatalogSupplierId] =
    useState("");

  const [search, setSearch] = useState("");

  const [selected, setSelected] = useState([]);

  const [quantities, setQuantities] = useState(() =>
    Object.fromEntries(
      initialItems.filter((item) => validId(item.productId))
        .map((item) => [
          String(item.productId),
          String(item.purchaseQty ?? item.qty ?? 1),
        ])
    )
  );

  const [supplierLoading, setSupplierLoading] = useState(true);
  const [productLoading, setProductLoading] = useState(false);
  const [supplierError, setSupplierError] = useState("");
  const [productError, setProductError] = useState("");
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // FETCH DISTRIBUTORS
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setSupplierLoading(true);
    setSupplierError("");

    getDirectSuppliers(controller.signal)
      .then((data) => {
        if (active) setSuppliers(data);
      })
      .catch((err) => {
        if (active) {
          setSuppliers([]);
          setSupplierError(
            err.response?.data?.message || err.message
          );
        }
      })
      .finally(() => {
        if (active) setSupplierLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [reload]);

  // FETCH SELECTED DISTRIBUTOR PRODUCTS
  useEffect(() => {
    if (!validId(supplierId)) {
      setProducts([]);
      setCatalogSupplierId("");
      setProductLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    setProducts([]);
    setCatalogSupplierId("");
    setProductLoading(true);
    setProductError("");

    getSupplierProducts(
      supplierId,
      "",
      controller.signal
    )
      .then((data) => {
        if (active) {
          setProducts(data);
          setCatalogSupplierId(supplierId);
        }
      })
      .catch((err) => {
        if (active) {
          setProducts([]);
          setProductError(
            err.response?.data?.message || err.message
          );
        }
      })
      .finally(() => {
        if (active) setProductLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [supplierId, reload]);

  const supplier = suppliers.find(
    (item) => String(item.supplierId) === supplierId
  );

  const ready =
    Boolean(supplier) &&
    !supplierLoading &&
    !supplierError &&
    !productLoading &&
    !productError &&
    catalogSupplierId === supplierId;

  const catalog = ready ? products : [];

  // SEARCH PRODUCTS
  const filteredProducts = catalog.filter((product) =>
    [product.productName, product.productCode].some(
      (value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(search.trim().toLowerCase())
    )
  );

  const isAdded = (id) =>
    Object.hasOwn(quantities, String(id));

  const availableProducts = filteredProducts.filter(
    (product) =>
      !isAdded(product.productId) &&
      validCatalogProduct(product)
  );

  const pendingProducts = catalog.filter(
    (product) =>
      selected.includes(String(product.productId)) &&
      !isAdded(product.productId) &&
      validCatalogProduct(product)
  );

  const allSelected =
    availableProducts.length > 0 &&
    availableProducts.every((product) =>
      selected.includes(String(product.productId))
    );

  // EXISTING ITEMS WITH AUTOMATIC OFFERS
  const items = catalog
    .filter(
      (product) =>
        isAdded(product.productId) &&
        validCatalogProduct(product)
    )
    .map((product) =>
      buildDirectItem(
        product,
        quantities[String(product.productId)]
      )
    );

  const missingCount = ready
    ? Object.keys(quantities).length - items.length
    : 0;

  const validItems =
    items.length > 0 &&
    missingCount === 0 &&
    items.every(
      (item) =>
        validQuantity(item.purchaseQty) &&
        Number.isSafeInteger(item.freeQty)
    );

  const totals = calculateDirectOrder(items);

  // CHANGE DISTRIBUTOR
  const changeSupplier = (id) => {
    if (id === supplierId) return;

    if (
      (Object.keys(quantities).length || selected.length) &&
      !window.confirm(
        "Changing distributor will clear selected medicines. Continue?"
      )
    ) {
      return;
    }

    setSupplierId(id);
    setProducts([]);
    setCatalogSupplierId("");
    setSelected([]);
    setQuantities({});
    setSearch("");
    setError("");
    setProductError("");
  };

  // SELECT INDIVIDUAL PRODUCT
  const toggleProduct = (id, checked) => {
    const productId = String(id);

    setSelected((previous) =>
      checked
        ? [...new Set([...previous, productId])]
        : previous.filter((item) => item !== productId)
    );
  };

  // SELECT ALL MATCHING PRODUCTS
  const toggleAll = (checked) => {
    const ids = availableProducts.map(
      (product) => String(product.productId)
    );

    setSelected((previous) =>
      checked
        ? [...new Set([...previous, ...ids])]
        : previous.filter((id) => !ids.includes(id))
    );
  };

  // ADD MULTIPLE PRODUCTS
  const addProducts = () => {
    if (!ready || !pendingProducts.length) return;

    setQuantities((previous) => {
      const next = { ...previous };

      pendingProducts.forEach((product) => {
        const id = String(product.productId);

        if (!Object.hasOwn(next, id)) {
          next[id] = "1";
        }
      });

      return next;
    });

    setSelected([]);
    setError("");
  };

  // CHANGE PURCHASE QUANTITY ONLY
  const changeQuantity = (id, value) => {
    if (value !== "" && !/^\d+$/.test(value)) {
      return;
    }

    setQuantities((previous) => ({
      ...previous,
      [String(id)]: value,
    }));

    setError("");
  };

  // REMOVE PRODUCT
  const removeProduct = (id) => {
    setQuantities((previous) => {
      const next = { ...previous };

      delete next[String(id)];

      return next;
    });
  };

  const removeUnavailable = () => {
    const availableIds = new Set(
      catalog
        .filter(validCatalogProduct)
        .map((product) => String(product.productId))
    );

    setQuantities((previous) =>
      Object.fromEntries(
        Object.entries(previous).filter(([id]) =>
          availableIds.has(id)
        )
      )
    );
  };

  // REVIEW ORDER
  const reviewOrder = (event) => {
    event.preventDefault();

    if (!ready || !validItems) {
      setError("Select distributor and valid medicine quantities.");
      return;
    }

    onNext(
      supplier,
      items.map((item) => ({
        ...item,
        purchaseQty: Number(item.purchaseQty),
      }))
    );
  };

  return (
    <div className="po-page po-direct-page">

      <header className="po-heading">
        <div>
          <h1>Direct Purchase Order</h1>
          <p>Create a purchase order without quotation.</p>
        </div>

        <button
          type="button"
          className="po-back-btn"
          onClick={onBack}
        >
          <ArrowLeft size={18} /> Back
        </button>
      </header>

      {(error || supplierError || productError) && (
        <div className="po-alert po-alert-error" role="alert">
          {error || supplierError || productError}

          {(supplierError || productError) && (
            <button
              type="button"
              className="po-btn"
              onClick={() => setReload((value) => value + 1)}
            >
              Retry
            </button>
          )}
        </div>
      )}

      <form onSubmit={reviewOrder}>

        {/* DISTRIBUTOR DETAILS */}

        <section className="po-card">
          <h2>
            <Building2 size={22} /> Distributor Details
          </h2>

          <div className="po-field">
            <label htmlFor="directSupplier">
              Select Distributor (Supplier) *
            </label>

            <select
              id="directSupplier"
              required
              value={supplierId}
              disabled={supplierLoading || !!supplierError}
              onChange={(e) => changeSupplier(e.target.value)}
            >
              <option value="">
                {supplierLoading
                  ? "Loading distributors..."
                  : "Select Distributor"}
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
          </div>
        </section>

        {/* MULTIPLE MEDICINES SELECTION */}

        <section className="po-card">
          <h2>
            <Package size={22} /> Select Medicines
          </h2>

          {!supplierId ? (
            <div className="po-empty">
              Please select a distributor first.
            </div>
          ) : productLoading || supplierLoading ? (
            <div className="po-empty">
              Loading distributor products...
            </div>
          ) : ready ? (
            <>
              <div className="po-direct-search">
                <div className="po-field">
                  <label>
                    <Search size={16} /> Search Product
                  </label>

                  <input
                    type="search"
                    placeholder="Search medicine name or code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="po-table-container">
                <table className="po-table">

                  <thead>
                    <tr>
                      <th>
                        <label>
                          <input
                            type="checkbox"
                            checked={allSelected}
                            disabled={!availableProducts.length}
                            onChange={(e) => toggleAll(e.target.checked)}
                            style={{
                              width: "auto",
                              accentColor: "#15b9ca",
                            }}
                          />
                          {" "}Select All
                        </label>
                      </th>

                      <th>Product</th>
                      <th>Rate</th>
                      <th>GST</th>
                      <th>Free Scheme</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map((product) => {
                      const added = isAdded(product.productId);
                      const valid = validCatalogProduct(product);

                      return (
                        <tr key={product.productId}>
                          <td>
                            <input
                              type="checkbox"
                              checked={
                                added ||
                                selected.includes(
                                  String(product.productId)
                                )
                              }
                              disabled={added || !valid}
                              onChange={(e) =>
                                toggleProduct(
                                  product.productId,
                                  e.target.checked
                                )
                              }
                              style={{
                                width: "auto",
                                accentColor: "#15b9ca",
                              }}
                            />
                          </td>

                          <td>
                            <strong>{product.productName}</strong>
                            <small style={{ display: "block" }}>
                              {product.productCode}
                              {added ? " (Added)" : ""}
                            </small>
                          </td>

                          <td>
                            {valid ? money(product.purchaseRate) : "—"}
                          </td>

                          <td>{product.gstPercent}%</td>

                          <td>
                            {product.buyQty > 0 &&
                            product.freeQty > 0
                              ? `Buy ${product.buyQty}, get ${product.freeQty} free`
                              : "No scheme"}
                          </td>
                        </tr>
                      );
                    })}

                    {!filteredProducts.length && (
                      <tr>
                        <td colSpan={5}>
                          No matching medicines found.
                        </td>
                      </tr>
                    )}
                  </tbody>

                </table>
              </div>

              <div className="po-actions">
                <button
                  type="button"
                  className="po-primary-btn"
                  onClick={addProducts}
                  disabled={!pendingProducts.length}
                >
                  <Plus size={18} />
                  Add Selected Products ({pendingProducts.length})
                </button>
              </div>
            </>
          ) : null}
        </section>

        {/* SELECTED PRODUCTS */}

        <section className="po-card">
          <h2>Selected Products ({items.length})</h2>

          {missingCount > 0 && (
            <div className="po-alert po-alert-error">
              Some previously selected medicines are unavailable.
              <button
                type="button"
                className="po-btn"
                onClick={removeUnavailable}
              >
                Remove unavailable products
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="po-empty">
              No products added.
            </div>
          ) : (
            <div className="po-table-container">
              <table className="po-table po-direct-table">

                <thead>
                  <tr>
                    <th>Medicine</th>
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
                        <strong>{item.productName}</strong>
                        <small>{item.productCode}</small>
                      </td>

                      <td>
                        <input
                          required
                          type="number"
                          min="1"
                          step="1"
                          value={item.purchaseQty}
                          onChange={(e) =>
                            changeQuantity(
                              item.productId,
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td>{item.freeQty}</td>

                      <td>{money(item.rate)}</td>

                      <td>{item.discountPercent}%</td>

                      <td>{item.gstPercent}%</td>

                      <td>
                        {money(totals.details[index].amount)}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="po-direct-remove"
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

        {/* SUMMARY */}

        <div className="po-summary-grid">
          {[
            ["Gross Amount", totals.poGrossAmount],
            ["Discount", totals.poDiscountAmount],
            ["GST Amount", totals.poTaxAmount],
            ["Estimated Total", totals.poTotalAmount],
          ].map(([label, value]) => (
            <div className="po-summary-card" key={label}>
              <span>{label}</span>
              <strong>{money(value)}</strong>
            </div>
          ))}
        </div>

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
            disabled={!ready || !validItems}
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