import { getObject } from "@/utils/index";
import { hasPermission } from "../../../g6Assets/utils";
import { EDGE_RIGHT_MENU } from "../../utils/config";
import { deleteEventHandle } from "./nodesEvent";

const getEdgeClickItems = (mainTopo, item) => {
  const edgeItem = item;
  const model = item.getModel();
  let { config } = model;

  let result = [];
  const originContextMenu = EDGE_RIGHT_MENU;
  let RIGHT_MENU = [];
  const overContextMenu =
    mainTopo.$$hiteConfig.topo.config.edge.overContextMenu;
  if (overContextMenu) {
    RIGHT_MENU = overContextMenu.map((item) => {
      return originContextMenu.find((originItem) => originItem.id === item);
    });
  } else {
    RIGHT_MENU = originContextMenu;
  }

  if (config) {
    if (!overContextMenu) {
      if (!config.contextMenuInfo || config?.contextMenuInfo.length === 0) {
        config.contextMenuInfo = RIGHT_MENU;
      }
    } else {
      config.contextMenuInfo = RIGHT_MENU;
    }
  }

  if (config) {
    // 如果没有删除按钮，需要默认补齐
    if (!config.contextMenuInfo.find(item => item.id === 4)) {
      config.contextMenuInfo.push({
        checked : true,
        id : 4,
        label : "删除资源",
      })
    }
    config.contextMenuInfo.forEach((item) => {
      if (item.checked) {
        const resourceInfo = getObject(model.config?.resourceInfo);

        switch (item.id) {
          case 1:
            // 实时告警
            // toDetail.call(mainTopo, model.resourceId, null, 1)
            result.push({
              label: item.label,
              name: item.name,
              onClick: () => {
                mainTopo.openCurrAlarmDialog(model.resourceId, {model});
              },
            });
            break;
          case 2:
            // toDetail.call(mainTopo, model.resourceId, model.resourceClass, 2)
            result.push({
              label: item.label,
              name: item.name,
              onClick: () => {
                mainTopo.openResourcePerformanceDialog(
                  model.resourceClass,
                  model.resourceId,
                  "performance",
                  {
                    label: resourceInfo.label,
                  }
                );
              },
            });
            break;
          case 3:
            // toDetail.call(mainTopo, model.resourceId, model.resourceClass, 3)
            result.push({
              label: item.label,
              name: item.name,
              onClick: () => {
                mainTopo.openResourcePerformanceDialog(
                  model.resourceClass,
                  model.resourceId,
                  "resource",
                  {
                    label: resourceInfo.label,
                  }
                );
              },
            });
            break;
          case 4:
            // toDetail.call(mainTopo, model.resourceId, model.resourceClass, 3)
            if (
              hasPermission(
                "cmdb:resource:PhysicalLink:del",
                mainTopo.$store.getters.permissions
              )
            ) {
              result.push({
                label: item.label,
                name: item.name,
                onClick: () => {
                  const allSelectedEdges = mainTopo.graph.findAllByState(
                    "edge",
                    "selected"
                  );
                  if (allSelectedEdges.length > 0) {
                    deleteEventHandle(
                      [],
                      allSelectedEdges,
                      mainTopo,
                      null
                    ).onClick();
                  } else {
                    edgeItem.setState('selected', true);
                    deleteEventHandle([], [], mainTopo, {
                      item: edgeItem,
                    }).onClick();
                  }
                },
              });
            }
            break;
        }
      }
    });
  }

  setTimeout(() => {
    const menuContainer = document.getElementsByClassName(
      "custom-topo-context"
    )[0];
    if (menuContainer) {
      menuContainer.style.opacity = 1;
    }
  }, 100);

  // 编辑态, 示意线路只有删除
  if (mainTopo.$refs["topoTool"].isEdit || model.config.isVirtualEdge) {
    result= result.filter(item => item.name === "delete")
    return result;
  }

  return result;
};

// async function toDetail(resourceId, resourceClass, type) {
//   resourceClass = type == 3 ? (resourceClass || 'PhysicalLink') : (resourceClass || 'Resource')
//   const formName = this.__getMetaForm(resourceClass, "RESOURCE", "config");
//   const { resourceStatus, res } = await this.$isResourceDeleted({
//     form: formName,
//     id: resourceId,
//   });

//   if (resourceStatus === "exist") {
//     if (type == 1) {
//       this.$toPage({
//         name: 'alarmHistoryPage',
//         params: {
//           resourceId: resourceId,
//           detectorId: -1,
//         },
//         query: { excludeAlarmType: 'storm', source: 'topo' },
//       })
//     } else if (type == 2) {
//       this.$toPage({
//         name: "performanceDetail",
//         params: {
//           meta: resourceClass,
//           id: resourceId
//         }
//       })
//     } else {
//       this.$toPage({
//         name: "resourceView",
//         params: {
//           meta: resourceClass,
//           template: 'resource',
//           id: resourceId,
//         }
//       });
//     }
//   } else if (resourceStatus === "deleted") {
//     this.$message.warning("该资源已删除");
//   } else if (resourceStatus === "requestFailed") {
//     this.$error("读取资源失败", res);
//   }
// }

export default getEdgeClickItems;
