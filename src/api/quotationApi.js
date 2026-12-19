import axiosClient from "./axiosClient";

export const getQuotationByNo = async (quotationNo) => {

  const response = await axiosClient.get(
    `/quotation/get/${encodeURIComponent(
      quotationNo.trim()
    )}`
  );

  return response.data;
};

export const getAllProducts = async () => {

  const response = await axiosClient.get(
    "/quotation/products"
  );

  return response.data;
};