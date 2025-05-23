import dashboardService from "@/api/home/dashboard/dashboardService.js";

export const queryDashboardById = async (id) => {
  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await dashboardService.queryDashboardById(id);

    if (res.status === 200) {
      result.success = true;
      result.data = res.data;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err.message;
  }

  return result;
};

export const editDashboard = async (data) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await dashboardService.editDashboard(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = err.message;
  }

  return result;
};
