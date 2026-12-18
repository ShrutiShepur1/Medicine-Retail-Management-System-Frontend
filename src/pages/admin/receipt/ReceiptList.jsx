
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  PackageCheck,
  ClipboardList,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

import "../../../styles/receipt/ReceiptList.css";

function ReceiptList({
  receipts = [],
  onCreate,
  onView,
  onEdit,
  onDelete,
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const filteredReceipts = useMemo(() => {
    return receipts.filter((receipt) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        receipt.receiptNo?.toLowerCase().includes(searchText) ||
        receipt.poNo?.toLowerCase().includes(searchText) ||
        receipt.supplierName?.toLowerCase().includes(searchText);

      const matchesStatus =
        status === "All" || receipt.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [receipts, search, status]);

  const totalAccepted = receipts.reduce(
    (sum, receipt) =>
      sum +
      (receipt.items || []).reduce(
        (itemSum, item) => itemSum + Number(item.acceptedQty || 0),
        0
      ),
    0
  );

  const totalValue = receipts.reduce(
    (sum, receipt) => sum + Number(receipt.totalAmount || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN")
      : "-";

  return (
    <div className="receipt-list-page">
      <div className="receipt-page-heading">
        <div>
          <span className="receipt-eyebrow">INVENTORY MANAGEMENT</span>
          <h1>Goods Receipt Notes</h1>
          <p>Manage medicines received against purchase orders.</p>
        </div>

        <button className="receipt-primary-btn" onClick={onCreate}>
          <Plus size={19} />
          Create Receipt
        </button>
      </div>

      <div className="receipt-stats-grid">
        <div className="receipt-stat-card">
          <div className="receipt-stat-icon">
            <ClipboardList size={23} />
          </div>
          <div>
            <span>Total Receipts</span>
            <h2>{receipts.length}</h2>
          </div>
        </div>

        <div className="receipt-stat-card">
          <div className="receipt-stat-icon">
            <PackageCheck size={23} />
          </div>
          <div>
            <span>Accepted Quantity</span>
            <h2>{totalAccepted.toFixed(3)}</h2>
          </div>
        </div>

        <div className="receipt-stat-card">
          <div className="receipt-stat-icon">
            <IndianRupee size={23} />
          </div>
          <div>
            <span>Total Receipt Value</span>
            <h2>{formatCurrency(totalValue)}</h2>
          </div>
        </div>
      </div>

      <div className="receipt-table-card">
        <div className="receipt-toolbar">
          <div>
            <h2>Receipt Records</h2>
            <p>View and manage your goods receipts.</p>
          </div>

          <div className="receipt-filter-group">
            <div className="receipt-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search GRN, PO or supplier..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Received">Received</option>
              <option value="Partially Received">Partially Received</option>
            </select>

            <button
              className="receipt-refresh-btn"
              title="Refresh list"
              onClick={() => {
                setSearch("");
                setStatus("All");
              }}
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        <div className="receipt-table-wrapper">
          <table className="receipt-table">
            <thead>
              <tr>
                <th>Receipt No.</th>
                <th>Receipt Date</th>
                <th>PO Number</th>
                <th>Supplier</th>
                <th>Accepted Qty</th>
                <th>Net Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredReceipts.length > 0 ? (
                filteredReceipts.map((receipt) => {
                  const accepted = (receipt.items || []).reduce(
                    (sum, item) =>
                      sum + Number(item.acceptedQty || 0),
                    0
                  );

                  return (
                    <tr key={receipt.receiptId}>
                      <td className="receipt-number">
                        {receipt.receiptNo}
                      </td>
                      <td>{formatDate(receipt.receiptDate)}</td>
                      <td>{receipt.poNo}</td>
                      <td>{receipt.supplierName}</td>
                      <td>{accepted.toFixed(3)}</td>
                      <td>{formatCurrency(receipt.totalAmount)}</td>
                      <td>
                        <span className="receipt-status">
                          {receipt.status}
                        </span>
                      </td>
                      <td>
                        <div className="receipt-actions">
                          <button
                            title="View"
                            onClick={() => onView(receipt.receiptId)}
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            title="Edit"
                            onClick={() => onEdit(receipt.receiptId)}
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            title="Delete"
                            className="receipt-delete-action"
                            onClick={() => onDelete(receipt.receiptId)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="receipt-empty-state">
                      <PackageCheck size={42} />
                      <h3>No Receipts Found</h3>
                      <p>
                        Create a goods receipt against an existing
                        purchase order.
                      </p>
                      <button
                        className="receipt-primary-btn"
                        onClick={onCreate}
                      >
                        <Plus size={18} />
                        Create First Receipt
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="receipt-table-footer">
          Showing {filteredReceipts.length} of {receipts.length} receipts
        </div>
      </div>
    </div>
  );
}

export default ReceiptList;
