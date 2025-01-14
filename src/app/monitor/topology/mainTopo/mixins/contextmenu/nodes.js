import resourceService from "@/api/cmdb/resourceService";
import toolService from "@/api/operation/toolService";
import { name2Config } from "@/app/components/protocols/utils/config.js"

import credentialService from '@/api/monitor/credentialService.js';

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
  }

  setTimeout(() => {
    const { bottom, height } = menuContainer.getBoundingClientRect();

    if (bottom > 940) {
      menuContainer.style.top = 940 - height + 'px';
    }
  }, 100)
}

const getNodes = (mainTopo, item) => {
  const firstLevel = ['real_time_alarm', 'indicator_detail', 'config_detail'];

  const model = item.getModel();

  let { config } = model;

  let result = [{ label: "" }]; // !必要空数据，如果没有，那么同步加载菜单逻辑不会走完，导致后续异步更新菜单也不会发生。最终导致菜单不显示

  const mode = mainTopo.graph.getCurrentMode();
  const nodes = mainTopo.graph.findAllByState("node", "selected").filter(item => {
    const model = item.getModel();
    return !model?.config.isVirtualNode && model.resourceClass !== 'Subnet' && !model?.config?.hasDeleted
  });

  if (nodes.length === 2) {
    const resourceIds = nodes.map(item => {
      return item.getModel().resourceId;
    })
    result.push({
      label: "创建物理链路",
      onClick: () => {
        mainTopo.$refs["addPhyLink"].toggleVisible({ fromId: resourceIds[0], toId: resourceIds[1] });
      },
    })

    showContextMenu();
    // return result;
  }

  // 运行态
  if (mode === 'default') {
    //创建网络风暴规则
    if (nodes.length >= 2 && mode === 'default' && mainTopo.$$hiteConfig.topo.config.node.createStorm) {
      result.push({
        label: "创建网络风暴规则",
        onClick: () => {
          mainTopo.$toPage({
            name: "stormSettingAdd",
            params: {
              resourceId: nodes.map(item => item.getModel().resourceId),
            }
          });
        },
      })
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

          setTimeout(() => {
            const menuContainer = document.getElementsByClassName("custom-topo-context")[0];
            if (menuContainer) {
              showContextMenu(originData, model, mainTopo);
              const menuBody = menuContainer.firstElementChild;
              let key = Object.keys(menuBody.dataset)[0];
              key = `data-v-${key.substring(1)}`;
              let html = '';
              originData.forEach(item => {
                if (item.checked) {
                  console.log('item', item);
                  html += `
            <div ${key} data-event-type="${item.name}"
              class="contextmenu_menu_item contextmenu_menu_item_clickable menu_item menu_item__available"
            >
              <span ${key} data-event-type="${item.name}" class="menu_item_label">${item.label}</span>
            <div ${key} class="menu_item_expand_icon"></div>
            </div>
          `;
                }
              })
              menuBody.innerHTML = html;
              menuBody.addEventListener('click', (evt) => {
                const type = evt.target.getAttribute('data-event-type');
                contextEvent(mainTopo, type, model);
              })

            }
          }, 100)
        })
      }

      // 配置了右键菜单
      if (config.contextMenuInfo?.length > 0 && !config?.hasDeleted) {
        showContextMenu(config.contextMenuInfo, model, mainTopo);
        result = [];
        const toolChildren = [];
        config.contextMenuInfo.forEach(item => {
          if (item.checked) {
            if (firstLevel.includes(item.name)) {
              result.push({
                label: item.label,
                onClick: () => {
                  if (config.hasDeleted) {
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
                  if (config.hasDeleted) {
                    mainTopo.$message.error("资源已删除");
                    return;
                  }
                  contextEvent(mainTopo, item.name, model);
                },
              })
            }
          }
        })
        result.push({
          label: "工具管理",
          children: toolChildren
        })
      }
    }
  }

  console.log('rrr', result);


  return result;

}

export default getNodes;
