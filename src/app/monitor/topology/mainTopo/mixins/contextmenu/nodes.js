import toolService from "@/api/operation/toolService";
import { name2Config } from "@/app/components/protocols/utils/config.js";

import credentialService from "@/api/monitor/credentialService.js";
import { getObject } from "@/utils/index";
import {
  alignOptions,
  ipRangeNoMenu,
  layoutOptions,
  layoutWithoutSub,
} from "../../../constant";
import { deleteEventHandle } from "./nodesEvent";
import resourceService from "@/api/cmdb/resourceService";
import { filterByPermission } from "./permissionRule";
import { runningModeDeleteItems } from "./constant";

// this: mainTopo

function fetchCredential(id, type, fn) {
  credentialService.getResourceCredential(id).then((res) => {
    if (res.status == 200) {
      if (res.data != null) {
        let ifNot = true;
        for (let key in res.data) {
          if (key === type) {
            ifNot = false;
            const credentialObj = res.data[key];
            credentialService.get(credentialObj.credential).then((res) => {
              if (res.status === 200) {
                if (typeof fn === "function") {
                  fn(res);
                }
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message);
              }
            });
          }
        }
        if (ifNot) {
          fn();
        }
      }
    }
  });
}

async function contextEvent({ mainTopo, type, model, event }) {
  const resourceInfo = getObject(model.config?.resourceInfo);

  switch (type) {
    case "real_time_alarm":
      // 实时告警
      // mainTopo.$toPage({
      //   name: 'alarmHistoryPage',
      //   params: {
      //     resourceId: model.resourceId,
      //     detectorId: -1,
      //   },
      //   query: { excludeAlarmType: 'storm', source: 'topo' },
      // });
      mainTopo.openCurrAlarmDialog({ resourceId: model.resourceId, model });
      break;
    case "indicator_detail":
      //性能详情
      // mainTopo.$toPage({
      //   name: "performanceDetail",
      //   params: {
      //     meta: model.resourceClass,
      //     id: model.resourceId
      //   }
      // });
      mainTopo.openResourcePerformanceDialog(
        model.resourceClass,
        model.resourceId,
        "performance",
        {
          label: resourceInfo.label,
          ip: resourceInfo.ip,
        }
      );
      break;
    case "config_detail":
      //资源详情
      // mainTopo.$toPage({
      //   name: "resourceView",
      //   params: {
      //     meta: model.resourceClass,
      //     id: model.resourceId,
      //     template: 'resource',
      //   }
      // });
      mainTopo.openResourcePerformanceDialog(
        model.resourceClass,
        model.resourceId,
        "resource",
        {
          label: resourceInfo.label,
          ip: resourceInfo.ip,
        }
      );
      break;

    case "ping":
      // ping 测试
      const pingConfig = name2Config("ping");
      mainTopo.pingConfig = {
        ...pingConfig,
        params: {
          ...pingConfig.params,
          ipAddress: model.config.resourceInfo.ip,
        },
        props: {
          ...pingConfig.props,
          ipAddress: {
            readonlys: [true, true, true, true],
          },
        },
        visible: true,
      };
      break;

    case "snmp_conn":
      // snmp 测试
      const snmpConnNewConfig = name2Config("snmp_conn");
      snmpConnNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      snmpConnNewConfig.props.autoFetchCredential = true;
      snmpConnNewConfig.props.defaultResourceId = model.resourceId;
      snmpConnNewConfig.visible = true;
      mainTopo.snmpConnConfig = snmpConnNewConfig;
      break;

    case "ssh":
      const sshNewConfig = name2Config("ssh");
      sshNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      sshNewConfig.props.autoFetchCredential = true;
      sshNewConfig.props.defaultResourceId = model.resourceId;
      sshNewConfig.visible = true;
      mainTopo.sshConfig = sshNewConfig;
      break;

    case "snmp":
      // snmp
      const snmpNewConfig = name2Config("snmp");
      snmpNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      snmpNewConfig.props.autoFetchCredential = true;
      snmpNewConfig.props.defaultResourceId = model.resourceId;
      snmpNewConfig.visible = true;
      mainTopo.snmpConfig = snmpNewConfig;
      break;

    case "web":
      // web 访问
      resourceService.getResourceById(model.resourceId).then((res) => {
        const { webUrl } = res.data;
        if (webUrl?.length > 0) {
          window.open(webUrl, "_blank");
        }
      });
      break;

    case "telnet":
      const telnetNewConfig = name2Config("telnet");
      telnetNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      telnetNewConfig.props.autoFetchCredential = true;
      telnetNewConfig.props.defaultResourceId = model.resourceId;
      telnetNewConfig.visible = true;
      mainTopo.telnetConfig = telnetNewConfig;
      break;

    case "onvif":
      const onvifNewConfig = name2Config("onvif");
      onvifNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      onvifNewConfig.props.autoFetchCredential = true;
      onvifNewConfig.props.defaultResourceId = model.resourceId;
      onvifNewConfig.visible = true;
      mainTopo.onvifConfig = onvifNewConfig;
      break;

    case "opcua":
      const opcuaNewConfig = name2Config("opcua");
      opcuaNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      opcuaNewConfig.props.autoFetchCredential = true;
      opcuaNewConfig.props.defaultResourceId = model.resourceId;
      opcuaNewConfig.visible = true;
      mainTopo.opcuaConfig = opcuaNewConfig;
      break;

    case "jdbc":
      const jdbcNewConfig = name2Config("jdbc");
      jdbcNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      jdbcNewConfig.props.autoFetchCredential = true;
      jdbcNewConfig.props.defaultResourceId = model.resourceId;
      jdbcNewConfig.visible = true;
      mainTopo.jdbcConfig = jdbcNewConfig;
      break;

    case "hiview":
      const hiviewNewConfig = name2Config("hiview");
      hiviewNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      hiviewNewConfig.props.defaultResourceId = model.resourceId;
      hiviewNewConfig.visible = true;
      mainTopo.hiviewConfig = hiviewNewConfig;
      break;

    case "sql_execute":
      const sqlNewConfig = name2Config("sql_execute");
      sqlNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      sqlNewConfig.props.autoFetchCredential = true;
      sqlNewConfig.props.defaultResourceId = model.resourceId;
      sqlNewConfig.visible = true;
      mainTopo.sqlConfig = sqlNewConfig;
      break;

    // 连接设备
    case "downLinkNode":
      // const { resourceId: id } = model;
      // mainTopo.downLinkConfig.id = id;
      // mainTopo.downLinkConfig.visible = true;
      // mainTopo.downLinkConfig.model = model;
      mainTopo.interconnectionDeviceVisible = true;
      break;

    case "deviceControl":
      mainTopo.$refs.deviceControl.showDialog(model);
      break;

    case "resourceRefresh":
      mainTopo.$refs.deviceRefresh.showDialog(model);
      break;

    // 链路识别
    case "deviceLink":
      mainTopo.neighborDiscoveryVisible = true;
      // mainTopo.$refs.neighborDiscovery.showDialog([model.resourceId]);
      break;

    // case "resourceDelete":
    //   // 这里是单击事件
    //   deleteEventHandle([], [], mainTopo, event).onClick();
    //   break;
    case "topoDelete":
      const node = mainTopo.graph.findById(model.id);
      node.setState("selected", true);
      mainTopo.$refs.contextMenuDeleteDialog.singleNodeDelete(model);
      // mainTopo.$refs.topoTool.clickToolItem('delete', {cancel: () => {
      //   node.setState("selected", false);
      // }});
      break;

    default:
      console.log("type", type);
      // mainTopo.$message.info('click ' + type);
      break;
  }
}

// 此函数控制当需要在接口返回后，重新定义右键菜单时的场景
function showContextMenu(menuList, model, mainTopo, event) {
  let result = [];

  // !前端特殊处理的菜单逻辑
  if (menuList) {
    // 删除菜单自定义控制
    // if (!menuList.find(item => item.name === "resourceDelete")) {
      // menuList.push({
      //   id: "resourceDelete",
      //   label: "删除资源",
      //   name: "resourceDelete",
      //   checked: true,
      // })
    // }

    // 设备管控自定义控制
    if (mainTopo.$$hiteConfig.topo.config.node.deviceControl) {
      // 赫斯曼、海斯科、Moxa、东土、三旺、思科
      const includeCls = [
        "hirschmann",
        "hiscom",
        "moxa_switch",
        "kyland",
        "3onedata",
        "cisco",
        "fiberroad",
      ];
      if (includeCls.includes(model.resourceClass)) {
        if (menuList.every((item) => item.name !== "deviceControl")) {
          menuList.push({
            id: "deviceControl",
            label: "设备管控",
            name: "deviceControl",
            checked: true,
          });
        }
      }

      if (model.resourceId) {
        // menuList.push({
        //   "id": "deviceRefresh",
        //   "label": "设备刷新",
        //   "name": "deviceRefresh",
        //   "checked": true
        // })
        // menuList.push({
        //   "id": "linkRefresh",
        //   "label": "链路识别",
        //   "name": "linkRefresh",
        //   "checked": true
        // })
      }
    }

    const toolChildren = [];
    const toolsType = menuList
      .filter((item) => item.type === "tool")
      .map((item) => item.name);

    menuList.forEach((item) => {
      if (item.checked) {
        // 非二级目录的【常用工具】栏
        if (!toolsType.includes(item.name)) {
          result.push({
            label: item.label,
            name: item.name,
            onClick: () => {
              if (model.config.hasDeleted) {
                mainTopo.$message.error("资源已删除");
                return;
              }
              contextEvent({ mainTopo, type: item.name, model, event });
            },
          });
        } else {
          toolChildren.push({
            label: item.label,
            name: item.name,
            onClick: () => {
              if (model.config.hasDeleted) {
                mainTopo.$message.error("资源已删除");
                return;
              }
              contextEvent({ mainTopo, type: item.name, model, event });
            },
          });
        }
      }
    });

    const commonToolExcludeClass = ["hubDevice"];

    if (!commonToolExcludeClass.includes(model.resourceClass)) {
      if (toolChildren.length > 0) {
        result.push({
          name: "commonTools",
          label: "常用工具",
          children: toolChildren,
        });
      }
    }

    const allSelectedNodes = mainTopo.graph.findAllByState("node", "selected");
    const allSelectedEdges = mainTopo.graph.findAllByState("edge", "selected");

    // 删除资源
    // result.push(deleteEventHandle(allSelectedNodes, allSelectedEdges, mainTopo, event))

    result.push({
      id: "topo-delete",
      name: "topoDelete",
      label: "删除",
      onClick: () => {
        if (model.config.hasDeleted) {
          mainTopo.$message.error("资源已删除");
          return;
        }
        contextEvent({ mainTopo, type: "topoDelete", model, event });
      },
    });
  }

  // 统一入口 权限校验逻辑
  if (model) {
    result = filterByPermission({ menuItems: result, self: mainTopo });
    console.log(`☢️ ~ showContextMenu ~ result:`, result)
  }
  // 权限校验逻辑 end

  setTimeout(() => {
    const menuContainer = document.getElementsByClassName(
      "custom-topo-context"
    )[0];
    const { bottom, height } = menuContainer.getBoundingClientRect();

    if (bottom > 940) {
      menuContainer.style.top = 940 - height + "px";
    }
  }, 100);

  return result;
}

const getNodes = (mainTopo, event) => {
  const model = event.item.getModel();

  let { config } = model;

  let result = [];
  if (!event.item?.hasState('selected')) {
    event.item.setState("selected", true);
  }

  const mode = mainTopo.graph.getCurrentMode();
  const allSelectedNodes = mainTopo.graph.findAllByState("node", "selected");
  const allSelectedEdges = mainTopo.graph.findAllByState("edge", "selected");

  const physicsNodes = allSelectedNodes.filter((item) => {
    const model = item.getModel();
    return (
      !model?.config.isVirtualNode &&
      model.resourceClass !== "Subnet" &&
      !model?.config?.hasDeleted &&
      model.type !== "topo-node-terminal"
    );
  });

  if (physicsNodes.length === 2) {
    const resourceIds = physicsNodes.map((item) => {
      return item.getModel().resourceId;
    });
    if (mainTopo.$store.getters.resourceMeta.PhysicalLink) {
      result.push({
        label: "创建物理链路",
        name: "createPhyLink",
        onClick: () => {
          mainTopo.$refs["addPhyLink"].toggleVisible({
            fromId: resourceIds[0],
            toId: resourceIds[1],
          });
        },
      });
    }
  }

  // 运行态
  if (mode === "default") {
    // 运行态选中多个物理图元
    if (physicsNodes.length >= 2 && mode === "default") {
      if (
        physicsNodes.filter((item) =>
          mainTopo.__isMeta(item.getModel().resourceClass, "network")
          || mainTopo.__isMeta(item.getModel().resourceClass, "host")
          || mainTopo.__isMeta(item.getModel().resourceClass, "terminal")
          || ['ipDevice', 'unknownSwitch', 'macDevice', 'snmpDevice'].includes(item.getModel().resourceClass)
        ).length >= 1
      ) {
        //创建网络风暴规则
        if (mainTopo.$$hiteConfig.topo.config.node.createStorm) {
          result.push({
            label: "创建网络风暴规则",
            name: "createStormRule",
            onClick: () => {
              mainTopo.$toPage({
                name: "stormSettingAdd",
                params: {
                  resourceId: physicsNodes.map(
                    (item) => item.getModel().resourceId
                  ),
                },
              });
            },
          });
        }

        if (!mainTopo.$isIpRangeRole() && !mainTopo.$isResourceRole() && !mainTopo.isRoleTopo) {
          // 有链路的设备，才能有链路……是的，很抽象
          result.push({
            label: "邻居发现",
            onClick: () => {
              // get topo selected
              const selectedNodes = mainTopo.graph.findAllByState(
                "node",
                "selected"
              );
              const resourceIds = selectedNodes.map(
                (item) => item.getModel().resourceId
              );
              // mainTopo.$refs.linkRefresh.showDialog(resourceIds);
              mainTopo.neighborDiscoveryVisible = true;
            },
          });
        }
      }

      const notRefresh = ["macDevice", "hubDevice"];
      if (physicsNodes.some(item => !notRefresh.includes(item.getModel().resourceClass))) {

        // NMS2-9627 拓扑图框选多个设备后，右键，描述应该为设备刷新
        result.push({
          label: "设备刷新",
          name: "resource-discover",
          onClick: () => {
            const selectedNodes = mainTopo.graph.findAllByState(
              "node",
              "selected"
            );
            const ips = selectedNodes
              .map((item) => item.getModel().ip)
              .filter((item) => item);

            const hideMap = {
              label: true,
              importMode: true,
              method: true,
              depthLimit: true,
              excludeIpRanges: true,
              meta: true,
              excludeMetaClasses: true,
              topologyList: true,
            };
            mainTopo.$refs.topoTool.discovery.hideMap = hideMap;
            mainTopo.$refs.topoTool.discovery.plan.ipRanges = ips;
            mainTopo.$refs.topoTool.discovery.visible = true;
            // mainTopo.$refs.RightMenuDiscoverEntry.visible = true;
            // mainTopo.$refs.RightMenuDiscoverEntry.updateForm("plan", {
            //   ipRanges: ips,
            // });
          },
        });
      }

      showContextMenu();
    } else {
      let originData = [];
      // if (config.isVirtualNode || (event.item.hasState('selected') && allSelectedNodes.length > 1)) {
      //   // 事件在虚拟图元，或者选中多个图元时，在物理节点上右键，不做右键菜单展示
      //   return false;
      // }
      if (allSelectedNodes.length < 2) {
        //没有配置或编辑过右键菜单 需要去查询预置数据
        if (model.resourceId && (!config.contextMenuInfo ||
            (config.contextMenuInfo?.length === 0 && !config?.hasDeleted))) {
          // 一定要判断 model.resourceId 因为topology.default 是不合适的类型
          toolService.getContextMenu(model.resourceClass).then((res) => {
            // <div  class="contextmenu_menu_item contextmenu_menu_item_clickable menu_item menu_item__available">
            //   <span  class="menu_item_label"></span>
            //  <div  class="menu_item_expand_icon"></div>
            // </div>
            originData = res.data.reduce((list, item) => {
              // 数据库、中间件先去掉“性能详情”按钮，外加未知设备
              const ifTargetMeta = [
                // "database", "middleware",
                "device",
              ].some((resourceClass) =>
                mainTopo.__isMeta(model.resourceClass, resourceClass)
              );
              // 是否是性能详情
              const ifIndicatorDetail = item.columnValue === "indicator_detail";

              // 过滤掉删除按钮的后端控制逻辑
              const ifDelete = item.columnValue === "resourceDelete";

              if (!(ifTargetMeta && ifIndicatorDetail) && !ifDelete) {
                list.push({
                  id: item.columnValue,
                  label: item.columnLabel,
                  name: item.columnValue,
                  checked: item.selected,
                  type: item.type,
                  onClick: () => {
                    if (config.hasDeleted) {
                      mainTopo.$message.error("资源已删除");
                      return;
                    }
                    contextEvent({
                      mainTopo,
                      type: item.columnValue,
                      model,
                      event,
                    });
                  },
                });
              }
              return list;
            }, []);

            if (mainTopo.$isIpRangeRole()) {
              originData = originData.filter(item => !ipRangeNoMenu.includes(item.name));
            }

            const overContextMenu =
              mainTopo.$$hiteConfig.topo.config.node.overContextMenu;
            if (overContextMenu) {
              originData = originData.filter((item) => {
                return overContextMenu.includes(item.name);
              });
            }

            originData = showContextMenu(originData, model, mainTopo, event);

            // !到这里右键菜单已经渲染完毕了
            mainTopo.$contextmenu({
              items: originData,
              event,
              customClass: "custom-topo-context hide",
              zIndex: 9999,
              minWidth: 150,
            });
          });
        }

        // 配置了右键菜单
        if (config.contextMenuInfo?.length > 0 && !config?.hasDeleted) {
          result = showContextMenu(config.contextMenuInfo, model, mainTopo, event);
        }
      }
    }
    if (runningModeDeleteItems(model) && allSelectedNodes.length === 1) {
      result.push({
        label: "删除",
        name: "virtualNodeDelete",
        onClick: () => {
          mainTopo.graph.setItemState(event.item, "selected", true);
          mainTopo.$refs.contextMenuDeleteDialog.virtualNodeDelete();
        },
      });
    }
  } else {
    // 编辑态单个图元
    if (allSelectedNodes.length === 1) {
      result.push({
        id: "topo-delete",
        name: "topoDelete",
        label: "删除",
        onClick: () => {
          if (model.config.hasDeleted) {
            mainTopo.$message.error("资源已删除");
            return;
          }
          contextEvent({ mainTopo, type: "topoDelete", model, event });
        },
      });
    }
  }

  if (allSelectedNodes.length > 1) {
    const layoutBtns = [
      {
        label: "对齐方式",
        children: alignOptions.map((item) => ({
          label: item.label,
          onClick: () => {
            mainTopo.$refs.topoTool.changeAlignType(item);
          },
        })),
      },
      {
        label: "布局方式",
        children: layoutOptions
          .filter((item) => !layoutWithoutSub.includes(item.value))
          .map((item) => ({
            label: item.label,
            onClick: () => {
              mainTopo.$refs.topoTool.changeLayoutType(item);
            },
          })),
      },
    ];

    result.push(...layoutBtns);

    // 多选添加删除事件
    result.push(
      deleteEventHandle(allSelectedNodes, allSelectedEdges, mainTopo)
    );
  }

  return result;
};

export default getNodes;
