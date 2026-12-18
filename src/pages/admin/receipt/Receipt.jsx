
import { useState } from "react";

import "../../../styles/receipt/Receipt.css";

import ReceiptList from "./ReceiptList";
import CreateReceipt from "./CreateReceipt";
import ViewReceipt from "./ViewReceipt";
import EditReceipt from "./EditReceipt";

// Sample Purchase Orders
// Replace these with actual Purchase Order data when available.
const samplePurchaseOrders = [
  {
    poId: 1,
    poNo: "PO-2026-001",
    poDate: "2026-12-10",
    supplierName: "ABC Pharma Distributors",
    supplierId: 101,
    status: "Submitted",
    medicines: [
      {
        productId: 1,
        productName: "Paracetamol 500mg",
        productCode: "MED001",
        batchNo: "PCM2026A",
        orderedQty: 100,
        alreadyReceivedQty: 0,
        freeQty: 5,
        rate: 25,
        gstPercent: 12,
        expiryDate: "2028-12-31",
      },
      {
        productId: 2,
        productName: "Amoxicillin 500mg",
        productCode: "MED002",
        batchNo: "AMX2026B",
        orderedQty: 50,
        alreadyReceivedQty: 0,
        freeQty: 0,
        rate: 85,
        gstPercent: 12,
        expiryDate: "2028-06-30",
      },
    ],
  },
  {
    poId: 2,
    poNo: "PO-2026-002",
    poDate: "2026-12-12",
    supplierName: "XYZ Medical Distributors",
    supplierId: 102,
    status: "Submitted",
    medicines: [
      {
        productId: 3,
        productName: "Vitamin C Tablets",
        productCode: "MED003",
        batchNo: "VTC2026C",
        orderedQty: 80,
        alreadyReceivedQty: 0,
        freeQty: 5,
        rate: 45,
        gstPercent: 5,
        expiryDate: "2028-10-31",
      },
    ],
  },
];

function Receipt() {
  const [currentPage, setCurrentPage] = useState("list");
  const [receipts, setReceipts] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const handleCreate = () => {
    setSelectedReceipt(null);
    setCurrentPage("create");
  };

  const handleSave = (receiptData) => {
    const newReceipt = {
      ...receiptData,
      receiptId: Date.now(),
      receiptNo: `GRN-${new Date().getFullYear()}-${String(
        receipts.length + 1
      ).padStart(4, "0")}`,
      status: "Received",
      createdAt: new Date().toISOString(),
    };

    setReceipts((previous) => [newReceipt, ...previous]);
    setSelectedReceipt(newReceipt);
    setCurrentPage("view");
  };

  const handleView = (receiptId) => {
    const receipt = receipts.find(
      (item) => item.receiptId === receiptId
    );

    if (!receipt) {
      alert("Receipt not found.");
      return;
    }

    setSelectedReceipt(receipt);
    setCurrentPage("view");
  };

  const handleEdit = (receiptId) => {
    const receipt = receipts.find(
      (item) => item.receiptId === receiptId
    );

    if (!receipt) {
      alert("Receipt not found.");
      return;
    }

    setSelectedReceipt(receipt);
    setCurrentPage("edit");
  };

  const handleUpdate = (updatedReceipt) => {
    setReceipts((previous) =>
      previous.map((item) =>
        item.receiptId === updatedReceipt.receiptId
          ? updatedReceipt
          : item
      )
    );

    setSelectedReceipt(updatedReceipt);
    setCurrentPage("view");
  };

  const handleDelete = (receiptId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this receipt?"
    );

    if (!confirmDelete) return;

    setReceipts((previous) =>
      previous.filter((item) => item.receiptId !== receiptId)
    );
  };

  const handleBack = () => {
    setCurrentPage("list");
    setSelectedReceipt(null);
  };

  return (
    <div className="receipt-module">
      <div className="receipt-content">
        {currentPage === "list" && (
          <ReceiptList
            receipts={receipts}
            onCreate={handleCreate}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {currentPage === "create" && (
          <CreateReceipt
            purchaseOrders={samplePurchaseOrders}
            receipts={receipts}
            onSave={handleSave}
            onBack={handleBack}
          />
        )}

        {currentPage === "view" && (
          <ViewReceipt
            receipt={selectedReceipt}
            onBack={handleBack}
            onEdit={() =>
              setCurrentPage("edit")
            }
          />
        )}

        {currentPage === "edit" && (
          <EditReceipt
            receipt={selectedReceipt}
            purchaseOrders={samplePurchaseOrders}
            onBack={() => setCurrentPage("view")}
            onUpdate={handleUpdate}
          />
        )}
      </div>
    </div>
  );
}

export default Receipt;
