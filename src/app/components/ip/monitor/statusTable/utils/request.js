import ipManagementService from "@/api/ip/ipManagementService.js";
import ipRuleService from "@/api/monitor/ipRuleService.js";
import { getObject, getArray } from "@/utils/index";
import { SOURCE_IP, SOURCE_RESOURCE } from "./config";

export const queryPage = async ({ ip, mac, queryBy }) => {
  const result = {
    success: false,
    res: null,
    ipStatusList: [],
    macInfoList: [],
    message: "",
  };

  try {
    let res = null;

    if (queryBy === "mac") {
      res = await ipManagementService.queryMacStatusHistory(mac);
    } else {
      // 默认根据IP查询
      res = await ipManagementService.queryIpStatusHistory(ip);
    }

    if (res.status == 200) {
      const resData = getObject(res.data);
      result.ipStatusList = getArray(resData.ipStatusList);
      result.macInfoList = getArray(resData.macInfoList);
      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};

export const queryRecentStatus = async ({ ip, defaultSource }) => {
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
      let rows = getArray(resData.rows);

      if (rows.length === 0) {
        // add default
        rows = [{ sources: [defaultSource] }];
      } else {
        // limit length to 1
        rows = rows.slice(0, 1);
      }

      rows.forEach((item) => {
        const sources = getArray(item.sources);

        if (sources.length > 0) {
          const isIncludeDefault = sources.some((source) => {
            return source && source.toUpperCase() === defaultSource;
          });
          const isExcludeDefault = !isIncludeDefault;

          if (isExcludeDefault) {
            sources.unshift(defaultSource);
          }
        } else {
          sources.push(defaultSource);
        }

        const cnList = sources.reduce((cnList, source) => {
          if (source && source.toUpperCase() === SOURCE_IP) {
            cnList.push("IP管理");
          } else if (source && source.toUpperCase() === SOURCE_RESOURCE) {
            cnList.push("资源管理");
          }
          return cnList;
        }, []);

        item.sources = cnList.join("，");
        item.enabled = Boolean(item.enabled);

        return item;
      });

      result.data = getObject(rows[0]);
      result.success = true;
    }

    result.message = res.message;
    result.res = res;
  } catch (err) {
    console.error(err);
    result.message = err;
  }

  return result;
};
