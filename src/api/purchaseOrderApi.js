import axiosClient from "./axiosClient";

// SAVE PURCHASE ORDER

export const savePurchaseOrder = async (data) => {
  const response = await axiosClient.post(
    "/purchase-order/save",
    data
  );

  return response.data;
};

// GET ALL PURCHASE ORDERS

export const getAllPurchaseOrders = async () => {
  const response = await axiosClient.get(
    "/purchase-order/getAll"
  );

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (Array.isArray(response.data?.value)) {
    return response.data.value;
  }

  throw new Error("Invalid purchase order response.");
};

// GET PURCHASE ORDER BY ID

export const getPurchaseOrderById = async (poId) => {
  const response = await axiosClient.get(
    `/purchase-order/get/${poId}`
  );

  return response.data;
};

// UPDATE PURCHASE ORDER

export const updatePurchaseOrder = async (poId, data) => {
  const response = await axiosClient.put(
    `/purchase-order/update/${poId}`,
    data
  );

  return response.data;
};

// DELETE PURCHASE ORDER

export const deletePurchaseOrder = async (poId) => {
  const response = await axiosClient.delete(
    `/purchase-order/delete/${poId}`
  );

  return response.data;
};

// NEW: GET ACTIVE SUPPLIERS

export const getDirectSuppliers = async (signal) => {
  const response = await axiosClient.get(
    "/purchase-order/direct/suppliers",
    { signal }
  );

  if (!Array.isArray(response.data)) {
    throw new Error("Invalid supplier response.");
  }

  return response.data;
};

// NEW: GET ALL PRODUCTS AND SEARCH PRODUCTS

export const getDirectProducts = async (search = "", signal) => {
  const response = await axiosClient.get(
    "/purchase-order/direct/products",
    {
      params: search.trim()
        ? { search: search.trim() }
        : {},
      signal,
    }
  );

  if (!Array.isArray(response.data)) {
    throw new Error("Invalid product response.");
  }

  return response.data;
};