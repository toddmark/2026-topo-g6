import PermissionCheck from "@/utils/hasPermission";
import { result } from "lodash";

/**
 * 权限检查规则配置数组
 * 每个规则项是一个包含两个元素的数组：
 *   [0]<string>: 权限标识名称
 *   [1]<Function>: 权限检查函数，返回boolean值
 */
const needCheckRules = [
  [
    // 设备刷新权限检查
    "resourceRefresh",
    ({ metaName, self }) => {
      return PermissionCheck.hasDiscovery({ metaName, self });
    },
  ],
  [
    // 创建拓扑图权限检查
    "createTopoGraph",
    ({ metaName, self }) => {
      return PermissionCheck.hasTopoAdd({ self });
    },
  ],
  [
    // 拓扑发现权限检查
    "topo-discover",
    ({ metaName, self }) => {
      return PermissionCheck.hasDiscovery({metaName, self });
    },
  ],
  [
    // 删除资源权限检查 类型为 resourceDelete 的是后端字段，已废弃，改为前端控制 topoDelete
    "topoDelete",
    ({ metaName, self }) => {
      return PermissionCheck.hasResourceDelete({ metaName, self });
    },
  ],
  [
    // 新增资源权限检查
    "resourceAdd",
    ({ metaName, self }) => {
      return PermissionCheck.hasResourceAdd({ metaName, self });
    },
  ],
  [
    // 创建物理链路权限检查
    "createPhyLink",
    ({ metaName, self }) => {
      return PermissionCheck.hasResourceAdd({ metaName: "PhysicalLink", self });
    },
  ],
  [
    // 创建网络风暴规则权限检查
    "createStormRule",
    ({metaName, self}) => {
      return PermissionCheck.hasStormAdd({ metaName, self });
    },
  ],
  [
    // 常用工具权限检查
    "commonTools",
    ({ metaName, self }) => {
      return PermissionCheck.hasCommonTools({ metaName, self });
    },
  ],
  [
    // 连接设备
    "downLinkNode",
    ({ metaName, self }) => {
      // attention not resource role be use
      return !PermissionCheck.isResourceRole({ metaName, self });
    },
  ],
  [
    // 链路识别
    "deviceLink",
    ({ metaName, self }) => {
      // attention not resource role be use
      return !PermissionCheck.isResourceRole({ metaName, self });
    },
  ],
  [
    // 设备管控
    "deviceControl",
    ({ metaName, self }) => {
      // attention not resource role be use
      return PermissionCheck.hasCredential({ metaName, self });
    },
  ]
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
