import ipManagementService from "@/api/monitor/ipManagementService.js";
import formDataService from "@/api/form/formDataService.js";
import { markNodeLevel } from "@/utils/tree";
import { getObject, getArray } from "@/utils/index";

export const querySubnet = async (params) => {
  const { vm, hide } = params;
  const result = {
    tree: [],
    res: null,
  };

  try {
    const res = await ipManagementService.getSubnetTree({ params: { hide } });

    if (res.status === 200) {
      const data = res.data ? [res.data] : [];
      const firstNode = data[0];
      if (firstNode) {
        if (firstNode.id == null) {
          firstNode.id = -1;
        }

        firstNode.subnet = "所有IP";
      }

      result.tree = markNodeLevel({ root: data });
    } else {
      vm.$errorTip(res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const querySubnetResources = async () => {
  const result = { success: false, res: null, list: [], message: "" };

  try {
    const form = "config_subnet";
    const model = {
      pageNum: 1,
      pageSize: 100000,
      filters: [],
      order: "",
      sort: {
        column: "updatedTime",
        order: "desc",
      },
    };
    const meta = "Subnet";

    const res = await formDataService.page(form, model, meta);

    if (res.status === 200) {
      const data = getObject(res.data);
      const rows = getArray(data.rows);
      result.success = true;
      result.list = rows;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const changeNodeVisible = async ({ data }) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await ipManagementService.changeSubnetVisible(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const getQueryPage = async ({ data }) => {
  const result = { success: false, res: null, message: "" };

  try {
    const res = await ipManagementService.queryPage(data);

    if (res.status === 200) {
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
    result.success = true;
    result.list = res.data.rows;
    result.total = res.data.total;
  } catch (err) {
    result.message = err;
  }

  return result;
};
