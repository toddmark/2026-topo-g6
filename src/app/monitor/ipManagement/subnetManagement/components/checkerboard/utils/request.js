import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getObject, getArray, isEmptyStrOrNull } from "@/utils/index";
import {
  ONLINE_STATUS,
  OFFLINE_STATUS,
  UNKNOWN_STATUS,
  NEVER_ONLINE_STATUS,
} from "./config";

export const querySubnetIp = async ({ data, vm }) => {
  const config = {
    filters: [],
    pageNum: 1,
    pageSize: 10000,
    sort: { column: "ip", order: "asc", type: "IP" },
    ...data,
  };
  const result = {
    res: null,
    ipList: [],
    counts: {
      online: { used: 0, unused: 0 },
      offline: { used: 0, unused: 0 },
      unknown: { used: 0, unused: 0 },
    },
  };

  try {
    const res = await ipManagementService.querySubnetIp(config);

    if (res.status === 200) {
      const data = getObject(res.data);
      let rows = getArray(data.rows);

      if (rows.length > 0) {
        // 补 0 和 255
        rows = [{}, ...rows, {}];
      }

      rows.forEach((item, index) => {
        const ifStartOrEnd = [0, 255].includes(index);

        if (ifStartOrEnd) {
          item.disabled = true;
        } else {
          item.disabled = false;

          item._used =
            !isEmptyStrOrNull(item.bizDepartment) ||
            !isEmptyStrOrNull(item.bizUser) ||
            !isEmptyStrOrNull(item.bizBusiness) ||
            !isEmptyStrOrNull(item.bizLabel) ||
            !isEmptyStrOrNull(item.bizType) ||
            !isEmptyStrOrNull(item.bizLocation) ||
            !isEmptyStrOrNull(item.bizComment);

          if (item.ipStatus === ONLINE_STATUS) {
            if (item._used) {
              result.counts.online.used++;
            } else {
              result.counts.online.unused++;
            }
          } else if (
            [OFFLINE_STATUS, NEVER_ONLINE_STATUS].includes(item.ipStatus)
          ) {
            // 从未在线过也是离线
            if (item._used) {
              result.counts.offline.used++;
            } else {
              result.counts.offline.unused++;
            }
          } else if (item.ipStatus === UNKNOWN_STATUS) {
            if (item._used) {
              result.counts.unknown.used++;
            } else {
              result.counts.unknown.unused++;
            }
          }
        }
      });

      result.ipList = rows;
    } else {
      vm.$errorTip(res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};
