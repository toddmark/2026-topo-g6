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
      mainTopo.$toPage({
        name: 'alarmHistoryPage',
        params: {
          resourceId: model.resourceId,
          detectorId: -1,
        },
        query: { excludeAlarmType: 'storm', source: 'topo' },
      });
      break;
    case "indicator_detail":
      //性能详情
      mainTopo.$toPage({
        name: "performanceDetail",
        params: {
          meta: model.resourceClass,
          id: model.resourceId
        }
      });
      break;
    case "config_detail":
      //资源详情
      mainTopo.$toPage({
        name: "resourceView",
        params: {
          meta: model.resourceClass,
          id: model.resourceId,
          template: 'resource',
        }
      });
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

      fetchCredential(model.resourceId, 'snmp', (res) => {
        snmpConnNewConfig.visible = true;
        if (res) {
          snmpConnNewConfig.props.visitKeyItems = JSON.parse(JSON.stringify(res.data));
        }
        mainTopo.snmpConnConfig = snmpConnNewConfig;
      })
      break;

    case "ssh":
      const sshNewConfig = name2Config("ssh");
      sshNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      fetchCredential(model.resourceId, 'ssh', (res) => {
        sshNewConfig.visible = true;
        if (res) {
          sshNewConfig.params.userName = res.data.parameters.username;
          sshNewConfig.params.password = res.data.parameters.password;
          sshNewConfig.params.port = res.data.parameters.port;
        }
        mainTopo.sshConfig = sshNewConfig;
      })
      break;

    case "snmp":
      // snmp
      const snmpNewConfig = name2Config("snmp");
      fetchCredential(model.resourceId, 'snmp', (res) => {
        snmpNewConfig.visible = true;
        if (res) {
          snmpNewConfig.props.visitKeyItems = JSON.parse(JSON.stringify(res.data));
          snmpNewConfig.params.ipAddress = model.config.resourceInfo.ip;
        }
        mainTopo.snmpConfig = snmpNewConfig;
      })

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
      telnetNewConfig.visible = true;
      mainTopo.telnetConfig = telnetNewConfig;
      break;

    case "onvif":
      const onvifNewConfig = name2Config("onvif");
      fetchCredential(model.resourceId, 'onvif', (res) => {
        onvifNewConfig.visible = true;
        if (res) {
          onvifNewConfig.params.ipAddress = model.config.resourceInfo.ip;
          onvifNewConfig.params.username = res.data.parameters.username;
          onvifNewConfig.params.password = res.data.parameters.password;
          onvifNewConfig.params.port = res.data.parameters.port;
          onvifNewConfig.params.credential = res.data.name;
        }
        mainTopo.onvifConfig = onvifNewConfig;
      })

      break;

    case "downLinkNode":
      const { resourceId: id } = model;
      mainTopo.downLinkConfig.id = id;
      mainTopo.downLinkConfig.visible = true;
      mainTopo.downLinkConfig.model = model;
      break;

    default:
      // mainTopo.$message.info('click ' + type);
      break;
  }
}

function showContextMenu() {
  setTimeout(() => {
    const menuContainer = document.getElementsByClassName("custom-topo-class")[0];
    menuContainer.style.opacity = 1;
  }, 100)
}

export const getNodes = (mainTopo, item) => {
  const model = item.getModel();

  let { config } = model;
  let result = [{ label: "" }];

  const mode = mainTopo.graph.getCurrentMode();
  const nodes = mainTopo.graph.findAllByState("node", "selected").filter(item => {
    const model = item.getModel();
    return !model?.config.isVirtualNode && model.resourceClass !== 'Subnet'
  });

  // 编辑态
  if (nodes.length === 2 && mode !== 'default') {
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
    return result;
  }

  // 运行态
  if (mode === 'default') {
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
          originData = res.data.map((item) => {
            return {
              id: item.columnValue,
              label: item.columnLabel,
              name: item.columnValue,
              checked: item.selected,
            };
          });

          const overContextMenu = mainTopo.$$hiteConfig.topo.config.node.overContextMenu;
          if (overContextMenu) {
            originData = originData.filter(item => {
              return overContextMenu.includes(item.name);
            })
          }

          const menuContainer = document.getElementsByClassName("custom-topo-class")[0];
          menuContainer.style.opacity = 1;
          if (menuContainer) {
            const menuBody = menuContainer.firstElementChild;
            let key = Object.keys(menuBody.dataset)[0];
            key = `data-v-${key.substring(1)}`;
            let html = '';
            originData.forEach(item => {
              if (item.checked) {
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
        })
      }

      // 配置了右键菜单
      if (config.contextMenuInfo?.length > 0 && !config?.hasDeleted) {
        setTimeout(() => {
          const menuContainer = document.getElementsByClassName("custom-topo-class")[0];
          menuContainer.style.opacity = 1;
        }, 100)
        config.contextMenuInfo.forEach(item => {
          if (item.checked) {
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
          }
        })
      }
    }
  }

  return result;

}

export default getNodes;
