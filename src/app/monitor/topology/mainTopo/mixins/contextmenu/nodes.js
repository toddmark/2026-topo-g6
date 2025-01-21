import resourceService from "@/api/cmdb/resourceService";
import toolService from "@/api/operation/toolService";
import { name2Config } from "@/app/components/protocols/utils/config.js"

import credentialService from '@/api/monitor/credentialService.js';
import { alignOptions, layoutOptions } from "../../../constant";



// this: mainTopo

function fetchCredential(id, type, fn) {
  credentialService.getResourceCredential(id).then(res => {
    if (res.status == 200) {
      if (res.data != null) {
        let ifNot = true;
        for (let key in res.data) {
          if (key === type) {
            ifNot = false;
            const credentialObj = res.data[key];
            credentialService.get(credentialObj.credential).then((res) => {
              if (res.status === 200) {
                if (typeof fn === 'function') {
                  fn(res);
                }
              } else {
                // this.$message.error(res.message);
                this.$errorTip(res.message);
              }
            })
          }
        }
        if (ifNot) {
          fn();
        }

      }
    }
  })
}

async function contextEvent(mainTopo, type, model) {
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
      mainTopo.openCurrAlarmDialog(model.resourceId)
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
      mainTopo.openResourcePerformanceDialog(model.resourceClass, model.resourceId, 'performance')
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
      mainTopo.openResourcePerformanceDialog(model.resourceClass, model.resourceId, 'resource')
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
            readonlys: [true, true, true, true]
          }
        },
        visible: true,
      }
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
      resourceService.getResourceById(model.resourceId).then(res => {
        const { webUrl } = res.data;
        if (webUrl?.length > 0) {
          window.open(webUrl, "_blank");
        }
      })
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

    case "downLinkNode":
      const { resourceId: id } = model;
      mainTopo.downLinkConfig.id = id;
      mainTopo.downLinkConfig.visible = true;
      mainTopo.downLinkConfig.model = model;
      break;

    case "deviceControl":
      mainTopo.$refs.deviceControl.showDialog(model);
      break;

    case "resourceRefresh":
      mainTopo.$refs.deviceRefresh.showDialog(model);
      break;

    case "deviceLink":
      mainTopo.$refs.linkRefresh.showDialog([model.resourceId]);
      break;
    default:
      // mainTopo.$message.info('click ' + type);
      break;
  }
}

// 此函数控制当需要在接口返回后，重新定义右键菜单时的场景
function showContextMenu(menuList, model, mainTopo) {

  let result = [];

  // !前端特殊处理的菜单逻辑
  if (menuList) {
    if (mainTopo.$$hiteConfig.topo.config.node.deviceControl) {
      if (model.resourceClass === "hirschmann" || model.resourceClass === "hiscom") {
        if (menuList.every(item => item.name !== "deviceControl")) {
          menuList.push({
            "id": "deviceControl",
            "label": "设备管控",
            "name": "deviceControl",
            "checked": true
          })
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
    const toolsType = ['ping', 'snmp_conn', 'ssh', 'snmp', 'web', 'telnet', 'onvif'];

    menuList.forEach(item => {
      if (item.checked) {
        if (!toolsType.includes(item.name)) {
          result.push({
            label: item.label,
            onClick: () => {
              if (model.config.hasDeleted) {
                mainTopo.$message.error("资源已删除");
                return;
              }
              contextEvent(mainTopo, item.name, model);
            },
          })
        } else {
          toolChildren.push({
            label: item.label,
            onClick: () => {
              if (model.config.hasDeleted) {
                mainTopo.$message.error("资源已删除");
                return;
              }
              contextEvent(mainTopo, item.name, model);
            },
          })
        }
      }
    })

    result.push(...[{
      label: "常用工具",
      children: toolChildren
    }, {
      label: "删除资源",
      onClick: () => {
        mainTopo.$hiteConfirm('确认删除选中的资源吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          resourceService.deletes(model.resourceId).then(res => {
            if (res.status == 200) {
              mainTopo.$deleteInfo(res.data);
              const item = mainTopo.graph.findById(model.id);
              mainTopo.graph.removeItem(item);
            } else {
              mainTopo.$error("删除失败", res);
            }
          }).catch(err => {
            mainTopo.$error("删除失败", err);
          })
        }).catch(() => {
        })
      }
    }])

  }

  setTimeout(() => {
    const menuContainer = document.getElementsByClassName("custom-topo-context")[0];
    const { bottom, height } = menuContainer.getBoundingClientRect();

    if (bottom > 940) {
      menuContainer.style.top = 940 - height + 'px';
    }
  }, 100)

  return result;
}

const getNodes = (mainTopo, event) => {

  const model = event.item.getModel();

  let { config } = model;

  let result = [];

  const mode = mainTopo.graph.getCurrentMode();
  const allSelectedNodes = mainTopo.graph.findAllByState("node", "selected");
  const allSelectedEdges = mainTopo.graph.findAllByState("edge", "selected");

  const physicsNodes = allSelectedNodes.filter(item => {
    const model = item.getModel();
    return !model?.config.isVirtualNode && model.resourceClass !== 'Subnet' && !model?.config?.hasDeleted
  });

  if (physicsNodes.length === 2) {
    const resourceIds = physicsNodes.map(item => {
      return item.getModel().resourceId;
    })
    if (mainTopo.$store.getters.resourceMeta.PhysicalLink) {
      result.push({
        label: "创建物理链路",
        onClick: () => {
          mainTopo.$refs["addPhyLink"].toggleVisible({ fromId: resourceIds[0], toId: resourceIds[1] });
        },
      })
    }

    // showContextMenu();
    // return result;
  }


  // 运行态
  if (mode === 'default') {
    //创建网络风暴规则
    if (physicsNodes.length >= 2 && mode === 'default') {
      if (mainTopo.$$hiteConfig.topo.config.node.createStorm) {
        result.push({
          label: "创建网络风暴规则",
          onClick: () => {
            mainTopo.$toPage({
              name: "stormSettingAdd",
              params: {
                resourceId: physicsNodes.map(item => item.getModel().resourceId),
              }
            });
          },
        })
      }
      result.push({
        label: "链路识别",
        onClick: () => {
          // get topo selected
          const selectedNodes = mainTopo.graph.findAllByState('node', 'selected');
          const resourceIds = selectedNodes.map(item => item.getModel().resourceId);
          mainTopo.$refs.linkRefresh.showDialog(resourceIds);
        },
      })

      showContextMenu();
    } else {


      let originData = [];
      // if (config.isVirtualNode || (event.item.hasState('selected') && allSelectedNodes.length > 1)) {
      //   // 事件在虚拟图元，或者选中多个图元时，在物理节点上右键，不做右键菜单展示
      //   return false;
      // }
      if (allSelectedNodes < 2) {
        // 需要去查询预置数据
        if (!config.contextMenuInfo || (config.contextMenuInfo?.length === 0 && !config?.hasDeleted)) {
          toolService.getContextMenu(model.resourceClass).then((res) => {
            // <div  class="contextmenu_menu_item contextmenu_menu_item_clickable menu_item menu_item__available">
            //   <span  class="menu_item_label"></span>
            //  <div  class="menu_item_expand_icon"></div>
            // </div>
            originData = res.data.reduce((list, item) => {
              // 数据库、中间件先去掉“性能详情”按钮，外加未知设备
              const ifTargetMeta = ["database", "middleware", "device"].some(
                (resourceClass) =>
                  mainTopo.__isMeta(model.resourceClass, resourceClass)
              );
              // 是否是性能详情
              const ifIndicatorDetail = item.columnValue === "indicator_detail";

              if (!ifTargetMeta || !ifIndicatorDetail) {
                list.push({
                  id: item.columnValue,
                  label: item.columnLabel,
                  name: item.columnValue,
                  checked: item.selected,
                  onClick: () => {
                    if (config.hasDeleted) {
                      mainTopo.$message.error("资源已删除");
                      return;
                    }
                    contextEvent(mainTopo, item.columnValue, model);
                  },
                });
              }

              return list;
            }, []);

            const overContextMenu = mainTopo.$$hiteConfig.topo.config.node.overContextMenu;
            if (overContextMenu) {
              originData = originData.filter(item => {
                return overContextMenu.includes(item.name);
              })
            }

            originData = showContextMenu(originData, model, mainTopo);
            mainTopo.$contextmenu({
              items: originData,
              event,
              customClass: "custom-topo-context hide",
              zIndex: 9999,
              minWidth: 150,
            });

          })
        }

        // 配置了右键菜单
        if (config.contextMenuInfo?.length > 0 && !config?.hasDeleted) {
          result = showContextMenu(config.contextMenuInfo, model, mainTopo);
        }
      }
    }
  }

  if (allSelectedNodes.length > 1) {
    const layoutBtns = [{
      label: "对齐方式",
      children: alignOptions.map(item => ({
        label: item.label,
        onClick: () => {
          mainTopo.$refs.topoTool.changeAlignType(item);
        },
      }))
    }, {
      label: "布局方式",
      children: layoutOptions.map(item => ({
        label: item.label,
        onClick: () => {
          mainTopo.$refs.topoTool.changeLayoutType(item);
        },
      }))
    }, {
      label: "删除资源",
      onClick: () => {
        const deleteGroup = [];
        const deleteItems = [];
        allSelectedNodes.forEach(item => {
          const model = item.getModel();
          // 示意图元
          if (model.resourceId) {
            deleteGroup.push(model.resourceId)
          }
          deleteItems.push(item);
        })

        allSelectedEdges.forEach(item => {
          const model = item.getModel();
          // 示意图元
          if (model.resourceId) {
            deleteGroup.push(model.resourceId)
          }
          deleteItems.push(item);
        })

        resourceService.deletes(deleteGroup.join(',')).then(res => {
          if (res.status == 200) {
            mainTopo.$deleteInfo(res.data);
            const item = mainTopo.graph.findById(model.id);
            mainTopo.graph.removeItem(item);
            deleteItems.forEach(item => {
              mainTopo.graph.removeItem(item);
            })
          } else {
            mainTopo.$error("删除失败", res);
          }
        })
      },
    }]

    result.push(...layoutBtns);
  }

  return result;

}

export default getNodes;
