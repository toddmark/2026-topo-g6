import PermissionCheck from "@/utils/hasPermission";
import { result } from "lodash";

/**
 *  needCheckName<Array> {
 *   [0]<string>: item.name,
 *   [1]<boolean>: check permission result
 * }
 */
const needCheckRules = [
  [
    // 设备刷新
    "resourceRefresh",
    ({ metaName, self }) => {
      return PermissionCheck.hasDiscovery({ metaName, self });
    },
  ],
  [
    // 创建拓扑图
    "createTopoGraph",
    ({ self }) => {
      return PermissionCheck.hasTopoAdd({ self });
    },
  ],
  [
    // 删除资源
    "resourceDelete",
    ({ metaName, self }) => {
      return PermissionCheck.hasResourceDelete({ metaName, self });
    },
  ],
  [
    // 新增资源
    "resourceAdd",
    ({ metaName, self }) => {
      return PermissionCheck.hasResourceAdd({ metaName, self });
    },
  ],
  [
    //创建物理链路
    "createPhyLink",
    ({ metaName, self }) => {
      return PermissionCheck.hasResourceAdd({ metaName: "PhysicalLink", self });
    },
  ],
  [
    //创建网络风暴规则
    "createStormRule",
    ({metaName, self}) => {
      return PermissionCheck.hasStormAdd({ metaName, self });
    },
  ],
];

const filterByPermission = ({ menuItems, self, metaName = "network" }) => {
  return menuItems.filter((item) => {
    const checkFilter = needCheckRules.find(
      (checkItem) => checkItem[0] === item.name
    );

    if (checkFilter) {
      return checkFilter[1]({ self, metaName });
    }
    return true;
  });
};

export { filterByPermission };
