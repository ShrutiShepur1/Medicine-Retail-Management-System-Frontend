
// import { useRef, useState } from "react";
// import { quotations } from "../../../data/quotationData";
// import "../../../styles/purchaseOrder/PurchaseOrder.css";
// function PurchaseOrder() {
//   const [selectedQNO, setSelectedQNO] = useState("");
//   const [quantities, setQuantities] = useState({});
//   const [orderSlip, setOrderSlip] = useState(null);
//   const orderSequence = useRef(1);

//   const selectedQuotation = quotations.find(
//     (item) => item.quotationNo === selectedQNO
//   );

//   // Quantity Change
//   const handleQuantityChange = (productId, value) => {
//     const medicine = selectedQuotation?.medicines.find(
//       (item) => item.productId === productId
//     );

//     const qty = Math.max(
//       0,
//       Math.min(Number(value) || 0, medicine?.availableStock || 0)
//     );

//     setQuantities((prev) => ({
//       ...prev,
//       [productId]: qty
//     }));
//   };

//   // Subtotal
//   const subtotal = selectedQuotation
//     ? selectedQuotation.medicines.reduce((total, medicine) => {
//         return total +
//           medicine.rate * (quantities[medicine.productId] || 0);
//       }, 0)
//     : 0;

//   // GST
//   const totalGST = selectedQuotation
//     ? selectedQuotation.medicines.reduce((total, medicine) => {
//         const amount =
//           medicine.rate * (quantities[medicine.productId] || 0);

//         return total + (amount * medicine.gst) / 100;
//       }, 0)
//     : 0;

//   const grandTotal = subtotal + totalGST;

//   // Select QNO
//   const handleQuotationChange = (e) => {
//     setSelectedQNO(e.target.value);
//     setQuantities({});
//     setOrderSlip(null);
//   };

//   // Submit Purchase Order
//   const handleSubmitOrder = () => {
//     if (!selectedQuotation) {
//       alert("Please select a Quotation Number!");
//       return;
//     }

//     const selectedMedicines = selectedQuotation.medicines
//       .filter((medicine) => quantities[medicine.productId] > 0)
//       .map((medicine) => {
//         const qty = quantities[medicine.productId];
//         const amount = medicine.rate * qty;
//         const gstAmount = (amount * medicine.gst) / 100;

//         return {
//           ...medicine,
//           quantity: qty,
//           amount,
//           gstAmount,
//           total: amount + gstAmount
//         };
//       });

//     if (selectedMedicines.length === 0) {
//       alert("Please enter at least one medicine quantity!");
//       return;
//     }

//     // Automatic PO Number
//     const poNumber =
//       "PO-" +
//       new Date().getFullYear() +
//       "-" +
//       String(orderSequence.current++).padStart(6, "0");

//     const newOrder = {
//       poNumber,
//       quotationNo: selectedQuotation.quotationNo,
//       distributor: selectedQuotation.distributor,
//       orderDate: new Date().toLocaleDateString("en-IN"),
//       medicines: selectedMedicines,
//       subtotal,
//       totalGST,
//       grandTotal
//     };

//     setOrderSlip(newOrder);
//   };

//   // Print Slip
//   const handlePrint = () => {
//     window.print();
//   };

//   return (
//     <div className="po-page">

//       {/* PAGE HEADING */}
//       <div className="po-heading po-no-print">
//         <div>
//           <h1>Purchase Order</h1>
//           <p>Create a new purchase order using quotation details.</p>
//         </div>
//       </div>

//       {/* QUOTATION DETAILS */}
//       {!orderSlip && (
//         <>
//           <div className="po-card po-no-print">
//             <h2>Quotation Details</h2>

//             <div className="po-form-grid">

//               <div className="po-field">
//                 <label>Select Quotation Number (QNO)</label>

//                 <select
//                   value={selectedQNO}
//                   onChange={handleQuotationChange}
//                 >
//                   <option value="">-- Select Quotation --</option>

//                   {quotations.map((quotation) => (
//                     <option
//                       key={quotation.quotationNo}
//                       value={quotation.quotationNo}
//                     >
//                       {quotation.quotationNo}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="po-field">
//                 <label>Distributor Name</label>

//                 <input
//                   type="text"
//                   value={selectedQuotation?.distributor || ""}
//                   placeholder="Automatic Distributor Name"
//                   readOnly
//                 />
//               </div>

//               <div className="po-field">
//                 <label>Quotation Date</label>

//                 <input
//                   type="text"
//                   value={selectedQuotation?.quotationDate || ""}
//                   placeholder="Automatic Date"
//                   readOnly
//                 />
//               </div>

//             </div>
//           </div>

//           {/* MEDICINE TABLE */}
//           {selectedQuotation && (
//             <>
//               <div className="po-card po-no-print">
//                 <h2>Medicine Details</h2>

//                 <div className="po-table-container">
//                   <table className="po-table">
//                     <thead>
//                       <tr>
//                         <th>Product ID</th>
//                         <th>Product Name</th>
//                         <th>Rate</th>
//                         <th>GST</th>
//                         <th>Available Stock</th>
//                         <th>Quantity</th>
//                         <th>Amount</th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {selectedQuotation.medicines.map((medicine) => {
//                         const qty =
//                           quantities[medicine.productId] || 0;

//                         const amount = medicine.rate * qty;

//                         return (
//                           <tr key={medicine.productId}>
//                             <td>{medicine.productId}</td>
//                             <td>{medicine.productName}</td>
//                             <td>₹{medicine.rate.toFixed(2)}</td>
//                             <td>{medicine.gst}%</td>
//                             <td>{medicine.availableStock}</td>

//                             <td>
//                               <input
//                                 className="po-quantity"
//                                 type="number"
//                                 min="0"
//                                 max={medicine.availableStock}
//                                 value={qty === 0 ? "" : qty}
//                                 placeholder="Quantity"
//                                 onChange={(e) =>
//                                   handleQuantityChange(
//                                     medicine.productId,
//                                     e.target.value
//                                   )
//                                 }
//                               />
//                             </td>

//                             <td>₹{amount.toFixed(2)}</td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>

//               {/* ORDER SUMMARY */}
//               <div className="po-card po-total-card po-no-print">
//                 <h2>Order Summary</h2>

//                 <div className="po-total-row">
//                   <span>Subtotal</span>
//                   <strong>₹{subtotal.toFixed(2)}</strong>
//                 </div>

//                 <div className="po-total-row">
//                   <span>Total GST</span>
//                   <strong>₹{totalGST.toFixed(2)}</strong>
//                 </div>

//                 <div className="po-total-row po-grand-total">
//                   <span>Grand Total</span>
//                   <strong>₹{grandTotal.toFixed(2)}</strong>
//                 </div>

//                 <button
//                   type="button"
//                   className="po-submit-btn"
//                   onClick={handleSubmitOrder}
//                 >
//                   Submit Purchase Order
//                 </button>
//               </div>
//             </>
//           )}

//           {!selectedQuotation && (
//             <div className="po-empty po-no-print">
//               <h3>Select a Quotation</h3>
//               <p>
//                 Select QNO to automatically display all medicine details.
//               </p>
//             </div>
//           )}
//         </>
//       )}

//       {/* PURCHASE ORDER SLIP */}
//       {orderSlip && (
//         <div className="po-slip">

//           <div className="po-slip-header">
//             <h1>MEDICARE</h1>
//             <h2>PURCHASE ORDER SLIP</h2>
//             <p>Medicine Distribution Management System</p>
//           </div>

//           <div className="po-slip-info">
//             <div>
//               <p><strong>PO Number:</strong> {orderSlip.poNumber}</p>
//               <p><strong>Quotation No:</strong> {orderSlip.quotationNo}</p>
//             </div>

//             <div>
//               <p><strong>Distributor:</strong> {orderSlip.distributor}</p>
//               <p><strong>Order Date:</strong> {orderSlip.orderDate}</p>
//             </div>
//           </div>

//           <h3>Ordered Medicine Details</h3>

//           <div className="po-table-container">
//             <table className="po-table">
//               <thead>
//                 <tr>
//                   <th>Product ID</th>
//                   <th>Product Name</th>
//                   <th>Rate</th>
//                   <th>GST</th>
//                   <th>Quantity</th>
//                   <th>Amount</th>
//                   <th>Total</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {orderSlip.medicines.map((medicine) => (
//                   <tr key={medicine.productId}>
//                     <td>{medicine.productId}</td>
//                     <td>{medicine.productName}</td>
//                     <td>₹{medicine.rate.toFixed(2)}</td>
//                     <td>{medicine.gst}%</td>
//                     <td>{medicine.quantity}</td>
//                     <td>₹{medicine.amount.toFixed(2)}</td>
//                     <td>₹{medicine.total.toFixed(2)}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           <div className="po-slip-total">
//             <p>
//               Subtotal: <strong>₹{orderSlip.subtotal.toFixed(2)}</strong>
//             </p>

//             <p>
//               Total GST: <strong>₹{orderSlip.totalGST.toFixed(2)}</strong>
//             </p>

//             <h2>
//               Grand Total: ₹{orderSlip.grandTotal.toFixed(2)}
//             </h2>
//           </div>

//           <div className="po-slip-footer">
//             <p>Thank you for your order!</p>
//             <p>Authorized Signature: __________________</p>
//           </div>

//           <div className="po-slip-actions po-no-print">
//             <button
//               className="po-submit-btn"
//               onClick={handlePrint}
//             >
//               Print Purchase Order Slip
//             </button>

//             <button
//               className="po-back-btn"
//               onClick={() => {
//                 setOrderSlip(null);
//                 setQuantities({});
//                 setSelectedQNO("");
//               }}
//             >
//               Create New Purchase Order
//             </button>
//           </div>

//         </div>
//       )}

//     </div>
//   );
// }

// export default PurchaseOrder;




import { useState } from "react";

import "../../../styles/purchaseOrder/PurchaseOrder.css";

import PurchaseOrderList from "./PurchaseOrderList";
import CreatePurchaseOrder from "./CreatePurchaseOrder";
import SelectPurchaseOrderMedicines from "./SelectPurchaseOrderMedicines";
import ReviewPurchaseOrder from "./ReviewPurchaseOrder";
import ViewPurchaseOrder from "./ViewPurchaseOrder";
import PurchaseOrderSuccess from "./PurchaseOrderSuccess";
import PurchaseOrderEdit from "./PurchaseOrderEdit";

import Receipt from "../receipt/Receipt";

// Frontend dummy orders
const dummyOrders = [
  {
    poId: 1,
    poNo: "PO-2026-001",
    poDate: "2026-12-10",
    supplierName: "ABC Pharma Distributors",
    poTotalAmount: 12500,
    status: "Submitted",
  },
  {
    poId: 2,
    poNo: "PO-2026-002",
    poDate: "2026-12-12",
    supplierName: "XYZ Medical Distributors",
    poTotalAmount: 18500,
    status: "Submitted",
  },
];

function PurchaseOrder() {
  const [currentPage, setCurrentPage] = useState("list");

  const [quotation, setQuotation] = useState(null);
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [selectedPurchaseOrder, setSelectedPurchaseOrder] = useState(null);

  const [orders, setOrders] = useState(dummyOrders);

  // =================================
  // CREATE NEW PURCHASE ORDER
  // =================================

  const handleCreate = () => {
    setQuotation(null);
    setSelectedMedicines([]);
    setSelectedPurchaseOrder(null);
    setCurrentPage("create");
  };

  // =================================
  // QUOTATION
  // =================================

  const handleQuotationNext = (quotationData) => {
    setQuotation(quotationData);
    setSelectedMedicines([]);
    setCurrentPage("medicines");
  };

  const handleMedicineBack = () => {
    setCurrentPage("create");
  };

  // =================================
  // MEDICINE SELECTION
  // =================================

  const handleMedicineNext = (medicines) => {
    setSelectedMedicines(medicines);
    setCurrentPage("review");
  };

  const handleReviewBack = () => {
    setCurrentPage("medicines");
  };

  // =================================
  // SUBMIT PURCHASE ORDER
  // =================================

  const handleSubmit = (purchaseOrderData) => {
    const newOrder = {
      ...purchaseOrderData,
      poId: Date.now(),
      status: "Submitted",
      poDate:
        purchaseOrderData.poDate ||
        new Date().toISOString().split("T")[0],
    };

    setOrders((prev) => [newOrder, ...prev]);

    setSelectedPurchaseOrder(newOrder);

    setCurrentPage("success");
  };

  // =================================
  // VIEW PURCHASE ORDER FROM LIST
  // =================================

  const handleView = (poId) => {
    const order = orders.find(
      (item) => item.poId === poId
    );

    if (!order) {
      alert("Purchase Order not found.");
      return;
    }

    setSelectedPurchaseOrder(order);
    setCurrentPage("view");
  };

  // =================================
  // EDIT PURCHASE ORDER
  // =================================

  const handleEdit = (poId) => {
    const order = orders.find(
      (item) => item.poId === poId
    );

    if (!order) {
      alert("Purchase Order not found.");
      return;
    }

    setSelectedPurchaseOrder(order);
    setCurrentPage("edit");
  };

  // =================================
  // UPDATE PURCHASE ORDER
  // =================================

  const handleUpdatePurchaseOrder = (updatedOrder) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.poId === updatedOrder.poId
          ? { ...order, ...updatedOrder }
          : order
      )
    );

    setSelectedPurchaseOrder(updatedOrder);
    setCurrentPage("view");
  };

  // =================================
  // SUCCESS PAGE NAVIGATION
  // =================================

  // View the newly created PO
  const handleSuccessView = () => {
    setCurrentPage("view");
  };

  // Back to Review Page without clearing information
  const handleSuccessBack = () => {
    setCurrentPage("review");
  };

  // =================================
  // RECEIPT NAVIGATION
  // =================================

  const handleCreateReceipt = () => {
    if (!selectedPurchaseOrder) {
      alert("Please select a Purchase Order first.");
      return;
    }

    setCurrentPage("receipt");
  };

  // Return from Receipt to Success Page
  const handleReceiptBack = () => {
    setCurrentPage("success");
  };

  // =================================
  // VIEW PAGE BACK
  // =================================

  // Return from View PO to Success Page
  const handleViewBack = () => {
    setCurrentPage("success");
  };

  // =================================
  // BACK TO PURCHASE ORDER LIST
  // =================================

  const handleBackToList = () => {
    setCurrentPage("list");
    setQuotation(null);
    setSelectedMedicines([]);
    setSelectedPurchaseOrder(null);
  };

  return (
    <div className="purchase-order-module">
      <div className="purchase-order-content">

        {/* PURCHASE ORDER LIST */}
        {currentPage === "list" && (
          <PurchaseOrderList
            orders={orders}
            onCreate={handleCreate}
            onView={handleView}
            onEdit={handleEdit}
          />
        )}

        {/* CREATE PURCHASE ORDER */}
        {currentPage === "create" && (
          <CreatePurchaseOrder
            onNext={handleQuotationNext}
            onCancel={handleBackToList}
          />
        )}

        {/* SELECT MEDICINES */}
        {currentPage === "medicines" && (
          <SelectPurchaseOrderMedicines
            medicines={quotation?.medicines || []}
            onBack={handleMedicineBack}
            onNext={handleMedicineNext}
          />
        )}

        {/* REVIEW PURCHASE ORDER */}
        {currentPage === "review" && (
          <ReviewPurchaseOrder
            quotation={quotation}
            selectedMedicines={selectedMedicines}
            onBack={handleReviewBack}
            onSubmit={handleSubmit}
          />
        )}

        {/* PURCHASE ORDER SUCCESS */}
        {currentPage === "success" && (
          <PurchaseOrderSuccess
            purchaseOrder={selectedPurchaseOrder}
            onView={handleSuccessView}
            onBack={handleSuccessBack}
            onCreateReceipt={handleCreateReceipt}
            onCreateNew={handleCreate}
          />
        )}

        {/* VIEW PURCHASE ORDER */}
        {currentPage === "view" && (
          <ViewPurchaseOrder
            purchaseOrder={selectedPurchaseOrder}
            onBack={handleViewBack}
          />
        )}

        {/* EDIT PURCHASE ORDER */}
        {currentPage === "edit" && (
          <PurchaseOrderEdit
            purchaseOrder={selectedPurchaseOrder}
            onBack={handleBackToList}
            onUpdate={handleUpdatePurchaseOrder}
          />
        )}

        {/* CREATE GOODS RECEIPT */}
        {currentPage === "receipt" && (
          <Receipt
            purchaseOrder={selectedPurchaseOrder}
            onBack={handleReceiptBack}
          />
        )}

      </div>
    </div>
  );
}

export default PurchaseOrder;
