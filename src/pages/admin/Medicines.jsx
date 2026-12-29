
import { useMemo, useState } from "react";
import "../../styles/medicinepage.css";

function Medicines() {
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("All");

  const [medicines, setMedicines] = useState([
    {
      id: 1,
      name: "Paracetamol 500mg",
      category: "Pain Relief",
      stock: 15,
      minimumStock: 20,
      reorderQuantity: 100,
      price: 12,
      expiry: "2027-06-15",
    },
    {
      id: 2,
      name: "Amoxicillin 500mg",
      category: "Antibiotic",
      stock: 15,
      minimumStock: 20,
      reorderQuantity: 100,
      price: 50,
      expiry: "2027-08-20",
    },
    {
      id: 3,
      name: "Cetirizine 10mg",
      category: "Allergy",
      stock: 90,
      minimumStock: 15,
      reorderQuantity: 50,
      price: 20,
      expiry: "2027-09-10",
    },
    {
      id: 4,
      name: "Vitamin D3 1000IU",
      category: "Vitamins",
      stock: 40,
      minimumStock: 20,
      reorderQuantity: 50,
      price: 30,
      expiry: "2027-12-10",
    },
    {
      id: 5,
      name: "Omeprazole 20mg",
      category: "Acidity",
      stock: 8,
      minimumStock: 15,
      reorderQuantity: 60,
      price: 40,
      expiry: "2027-10-15",
    },
  ]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Stock status
  const getStockStatus = (medicine) => {
    if (medicine.stock === 0) {
      return "Out of Stock";
    }

    if (medicine.stock <= medicine.minimumStock) {
      return "Low Stock";
    }

    return "Available";
  };

  // Automatic PO required medicines
  const automaticPOProducts = useMemo(() => {
    return medicines.filter(
      (medicine) =>
        medicine.stock <= medicine.minimumStock
    );
  }, [medicines]);

  // Search and filter
  const filteredMedicines = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return medicines.filter((medicine) => {
      const matchesSearch =
        medicine.name.toLowerCase().includes(searchText) ||
        medicine.category.toLowerCase().includes(searchText);

      const matchesStock =
        stockFilter === "All" ||
        getStockStatus(medicine) === stockFilter;

      return matchesSearch && matchesStock;
    });
  }, [medicines, search, stockFilter]);

  // Summary cards
  const totalMedicines = medicines.length;

  const lowStock = medicines.filter(
    (medicine) =>
      medicine.stock > 0 &&
      medicine.stock <= medicine.minimumStock
  ).length;

  const availableStock = medicines.filter(
    (medicine) =>
      medicine.stock > medicine.minimumStock
  ).length;

  const outOfStock = medicines.filter(
    (medicine) => medicine.stock === 0
  ).length;

  const totalCategories = new Set(
    medicines.map((medicine) => medicine.category)
  ).size;

  const totalReorderQuantity = automaticPOProducts.reduce(
    (total, medicine) => total + medicine.reorderQuantity,
    0
  );

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredMedicines.length / itemsPerPage)
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const visibleMedicines = filteredMedicines.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Delete medicine
  const deleteMedicine = (id) => {
    if (window.confirm("Delete this medicine?")) {
      setMedicines((previousMedicines) =>
        previousMedicines.filter(
          (medicine) => medicine.id !== id
        )
      );

      setCurrentPage(1);
    }
  };

  // Search
  const handleSearch = (event) => {
    setSearch(event.target.value);
    setCurrentPage(1);
  };

  // Stock filter
  const handleStockFilter = (event) => {
    setStockFilter(event.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="medicines-page">

      {/* PAGE HEADER */}
      <div className="medicines-heading">
        <div className="medicines-title-section">
          <div className="medicines-heading-icon">💊</div>

          <div>
            <h1>Medicines</h1>
            <p>Manage medicines and stock inventory</p>
          </div>
        </div>

        <button
          className="add-medicine-btn"
          type="button"
          onClick={() =>
            window.alert("Add Medicine form will be added next.")
          }
        >
          ＋ Add Medicine
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="medicine-summary">

        <div className="medicine-summary-card total-card">
          <div className="summary-icon">💊</div>
          <div className="summary-details">
            <h3>Total Medicines</h3>
            <h2>{totalMedicines}</h2>
            <p>Medicine records</p>
          </div>
        </div>

        <div className="medicine-summary-card available-card">
          <div className="summary-icon">✓</div>
          <div className="summary-details">
            <h3>Available Stock</h3>
            <h2>{availableStock}</h2>
            <p>Sufficient stock</p>
          </div>
        </div>

        <div className="medicine-summary-card low-card">
          <div className="summary-icon">⚠</div>
          <div className="summary-details">
            <h3>Low Stock</h3>
            <h2>{lowStock}</h2>
            <p>Needs attention</p>
          </div>
        </div>

        <div className="medicine-summary-card out-card">
          <div className="summary-icon">✕</div>
          <div className="summary-details">
            <h3>Out of Stock</h3>
            <h2>{outOfStock}</h2>
            <p>Stock unavailable</p>
          </div>
        </div>

        <div className="medicine-summary-card category-card">
          <div className="summary-icon">📦</div>
          <div className="summary-details">
            <h3>Total Categories</h3>
            <h2>{totalCategories}</h2>
            <p>Medicine categories</p>
          </div>
        </div>

      </div>

      {/* AUTOMATIC PURCHASE ORDER ALERT */}
      {automaticPOProducts.length > 0 && (
        <div className="automatic-po-alert">

          <div>
            <h3>⚠ Automatic Purchase Order</h3>

            <p>
              {automaticPOProducts.length} medicines require
              reordering.
            </p>

            <p>
              Total Reorder Quantity: {totalReorderQuantity}
            </p>
          </div>

          <span className="automatic-po-status">
            Reorder Required
          </span>

        </div>
      )}

      {/* MEDICINE TABLE */}
      <div className="medicine-table-card">

        <div className="medicine-table-heading">

          <div className="medicine-list-title">
            <div className="medicine-list-icon">📋</div>

            <div>
              <h2>Medicine Inventory</h2>
              <p>View and manage medicine stock</p>
            </div>
          </div>

          <div className="medicine-table-filters">

            <div className="medicine-search-box">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search medicines..."
                value={search}
                onChange={handleSearch}
              />
            </div>

            <select
              className="medicine-stock-filter"
              value={stockFilter}
              onChange={handleStockFilter}
            >
              <option value="All">All Stock</option>
              <option value="Available">Available</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>

          </div>

        </div>

        <div className="medicine-table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Medicine Name</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Available Stock</th>
                <th>Minimum Stock</th>
                <th>Reorder Qty</th>
                <th>Stock Status</th>
                <th>Automatic PO</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {visibleMedicines.map((medicine, index) => (
                <tr key={medicine.id}>

                  <td>{startIndex + index + 1}</td>

                  <td className="medicine-name">
                    {medicine.name}
                  </td>

                  <td>{medicine.category}</td>

                  <td>₹ {medicine.price.toFixed(2)}</td>

                  <td>{medicine.stock}</td>

                  <td>{medicine.minimumStock}</td>

                  <td>{medicine.reorderQuantity}</td>

                  <td>
                    <span
                      className={
                        medicine.stock === 0
                          ? "medicine-out-stock"
                          : medicine.stock <= medicine.minimumStock
                          ? "medicine-low-stock"
                          : "medicine-available"
                      }
                    >
                      {getStockStatus(medicine)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={
                        medicine.stock <= medicine.minimumStock
                          ? "po-required"
                          : "po-not-required"
                      }
                    >
                      {medicine.stock <= medicine.minimumStock
                        ? "Reorder Required"
                        : "Not Required"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="medicine-delete-btn"
                      type="button"
                      onClick={() => deleteMedicine(medicine.id)}
                    >
                      ▤ Delete
                    </button>
                  </td>

                </tr>
              ))}

              {visibleMedicines.length === 0 && (
                <tr>
                  <td colSpan="10" className="no-medicines">
                    No medicines found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="medicine-table-footer">

          <p>
            Showing{" "}
            {filteredMedicines.length === 0 ? 0 : startIndex + 1}
            {" "}to{" "}
            {Math.min(
              startIndex + itemsPerPage,
              filteredMedicines.length
            )}
            {" "}of {filteredMedicines.length} medicines
          </p>

          <div className="medicine-pagination">

            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
            >
              Previous
            </button>

            <button className="current-page" type="button">
              {currentPage}
            </button>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
            >
              Next
            </button>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Medicines;
