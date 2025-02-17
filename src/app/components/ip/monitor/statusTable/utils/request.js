import ipManagementService from "@/api/ip/ipManagementService.js";
import ipRuleService from "@/api/monitor/ipRuleService.js";
import { getObject, getArray } from "@/utils/index";

export const queryPage = async ({ data }) => {
  const result = { success: false, res: null, data: [], message: "" };

  try {
    const res = await ipManagementService.queryIpStatusHistory(data);

    if (res.status == 200) {
      const resData = getArray(res.data);

      result.data = getArray(resData).map((item) => {
        const sources = getArray(item.sources);

        if (sources.length === 0) {
          item.sources = "";
        } else {
          let sourceCN = "";
          sources.forEach((source) => {
            if (source && source.toUpperCase() === "IP") {
              sourceCN += "，IP管理";
            } else if (source && source.toUpperCase() === "RESOURCE") {
              sourceCN += "，资源管理";
            }
          });
          item.sources = sourceCN.slice(1);
        }

        return item;
      });

      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    result.message = err;
  }

  return result;
};

export const queryRecentStatus = async ({ ip }) => {
  const config = {
    pageNum: 1,
    pageSize: 15,
    filters: [
      {
        column: "ip",
        comparison: "EQ",
        params: ip,
        condition: "AND",
        enumMultiple: false,
        meta: false,
        type: "IP",
      },
    ],
    order: "",
    sort: { column: "updatedTime", order: "desc" },
  };

  const result = { success: false, res: null, data: null, message: "" };

  try {
    const res = await ipRuleService.page(config);

    if (res.status == 200) {
      const resData = getObject(res.data);
      const rows = getArray(resData.rows);

      rows.forEach((item) => {
        const sources = getArray(item.sources);

        if (sources.length === 0) {
          item.sources = "";
        } else {
          let sourceCN = "";
          sources.forEach((source) => {
            if (source && source.toUpperCase() === "IP") {
              sourceCN += "，IP管理";
            } else if (source && source.toUpperCase() === "RESOURCE") {
              sourceCN += "，资源管理";
            }
          });

          item.sources = sourceCN.slice(1);
        }

        return item;
      });

      result.data = getObject(rows[0]);
      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    result.message = err;
  }

  return result;
};
