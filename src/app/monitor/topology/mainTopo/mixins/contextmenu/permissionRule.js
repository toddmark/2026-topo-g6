/**
 *  needCheckName<Array> {
 *   [0]<string>: item.name,
 *   [1]<boolean>: check permission result
 * }
 */
import PermissionCheck from "@/utils/hasPermission";
const needCheckRules = [
  [
    // 设备刷新
    "resourceRefresh",
    ({ metaName, self }) => {
      return PermissionCheck.hasDiscovery({
        metaName,
        self,
      });
    },
  ],
  [
    // 创建拓扑图
    "createTopoGraph",
    ({ self }) => {
      return PermissionCheck.hasTopoAdd({ self });
    },
  ],
];

export { needCheckRules };
