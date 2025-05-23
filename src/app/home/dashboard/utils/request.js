import dashboardService from "@/api/home/dashboard/dashboardService.js";

export const exportDashboard = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await dashboardService.exportDashboard(data);
    result.success = true;
    result.res = res;
  } catch (err) {
    console.error(err);
    result.message = err.message;
  }

  return result;
};
