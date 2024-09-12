import ipManagementService from "@/api/monitor/ipManagementService.js";
import { markNodeLevel } from "@/utils/tree";

export const querySubnet = async (params) => {
  const { vm } = params;
  const result = {
    tree: [],
    res: null,
  };

  try {
    const res = await ipManagementService.getSubnetTree();

    if (res.status === 200) {
      const data = res.data ? [res.data] : [];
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
