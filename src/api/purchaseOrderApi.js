
import axiosClient from "./axiosClient";

// 1. Save Purchase Order
export const savePurchaseOrder = async (purchaseOrderData) => {
  const response = await axiosClient.post(
    "/purchase-order/save",
    purchaseOrderData
  );
  return response.data;
};

// 2. Get Purchase Order by ID
export const getPurchaseOrderById = async (poId) => {
  const response = await axiosClient.get(
    `/purchase-order/get/${poId}`
  );
  return response.data;
};

// 3. Get All Purchase Orders
export const getAllPurchaseOrders = async () => {
  const response = await axiosClient.get(
    "/purchase-order/getAll"
  );
  return response.data;
};

// 4. Update Purchase Order
export const updatePurchaseOrder = async (poId, purchaseOrderData) => {
  const response = await axiosClient.put(
    `/purchase-order/update/${poId}`,
    purchaseOrderData
  );
  return response.data;
};

// 5. Delete Purchase Order
export const deletePurchaseOrder = async (poId) => {
  const response = await axiosClient.delete(
    `/purchase-order/delete/${poId}`
  );
  return response.data;
};
