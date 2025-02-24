import ipManagementService from "@/api/monitor/ipManagementService.js";
import store from "@/store/index.js";
import { markNodeLevel } from "@/utils/tree";

export const queryTree = async () => {
  const result = {
    success: false,
    res: null,
    tree: [],
    message: "",
  };

  try {
    const res = await ipManagementService.getSubnetTree();

    if (res.status === 200) {
      let data = [];

      if (res.data) {
        res.data.isRoot = true;
        data = [res.data];
      }
      result.tree = markNodeLevel({ root: data });
      result.success = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
  }

  return result;
};
