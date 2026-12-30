import axiosClient from "./axiosClient";

// SAVE WITH QUOTATION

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

// GET DISTRIBUTORS / SUPPLIERS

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

// GET ALL PRODUCTS

export const getDirectProducts = async (
  search = "",
  signal
) => {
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

// GET DISTRIBUTOR WISE PRODUCTS

export const getSupplierProducts = async (
  supplierId,
  search = "",
  signal
) => {
  const id = Number(supplierId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("Select a valid distributor.");
  }

  const response = await axiosClient.get(
    "/purchase-order/direct/supplier-products",
    {
      params: {
        supplierId: id,
        search: search.trim(),
      },
      signal,
    }
  );

  if (!Array.isArray(response.data)) {
    throw new Error("Invalid supplier product response.");
  }

  return response.data;
};

// SAVE WITHOUT QUOTATION

export const saveDirectPurchaseOrder = async (data) => {
  const supplierId = Number(data.supplierId);

  if (
    !Number.isSafeInteger(supplierId) ||
    supplierId <= 0
  ) {
    throw new Error("Select a valid distributor.");
  }

  if (
    !Array.isArray(data.details) ||
    !data.details.length
  ) {
    throw new Error("Select at least one medicine.");
  }

  const payload = {
    poNo: data.poNo,

    poDate: data.poDate,

    quotationId: null,

    quotationNo: null,

    supplierId,

    poRemarks: data.poRemarks ?? "",

    createdBy: data.createdBy ?? null,

    details: data.details.map((item) => {
      const productId = Number(item.productId);

      const qty = Number(item.qty ?? item.purchaseQty);

      if (
        !Number.isSafeInteger(productId) ||
        productId <= 0 ||
        !Number.isSafeInteger(qty) ||
        qty <= 0
      ) {
        throw new Error("Invalid product or quantity.");
      }

      return {
        productId,
        qty,
      };
    }),

    termsAndConditions: data.termsAndConditions ?? [],
  };

  const response = await axiosClient.post(
    "/purchase-order/direct/save",
    payload
  );

  return response.data;
};