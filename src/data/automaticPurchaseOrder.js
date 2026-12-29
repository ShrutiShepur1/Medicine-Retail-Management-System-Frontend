import inventoryData from "./inventoryData";

export const getReorderPoint = (medicine) => {
  return medicine.dailySales *
    (medicine.leadTime + medicine.safetyDays);
};

export const getLowStockMedicines = (
  medicines = inventoryData
) => {
  return medicines.filter((medicine) => {
    const reorderPoint = Math.max(
      medicine.minimumStock,
      getReorderPoint(medicine)
    );

    return medicine.stock <= reorderPoint;
  });
};

export const generateAutomaticPO = (
  medicines = inventoryData
) => {
  const lowStock = getLowStockMedicines(medicines);

  const groups = {};

  lowStock.forEach((medicine) => {
    const supplier = medicine.supplier;

    if (!groups[supplier]) {
      groups[supplier] = [];
    }

    groups[supplier].push({
      ...medicine,
      requiredQty: medicine.reorderQty,
      totalAmount: medicine.reorderQty * medicine.price
    });
  });

  return Object.entries(groups).map(
    ([supplier, products], index) => ({
      poNo: `PO-AUTO-${Date.now()}-${index + 1}`,
      supplier,
      orderType: "AUTOMATIC",
      status: "Pending Approval",
      generatedAt: new Date().toISOString(),
      products,
      totalAmount: products.reduce(
        (total, product) => total + product.totalAmount,
        0
      )
    })
  );
};