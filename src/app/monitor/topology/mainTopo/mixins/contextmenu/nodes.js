import resourceService from "@/api/cmdb/resourceService";
import toolService from "@/api/operation/toolService";
import { name2Config } from "@/app/components/protocols/utils/config.js"

// this: mainTopo

function contextEvent(mainTopo, type, model) {
  switch (type) {
    case "real_time_alarm":
      // 实时告警
      console.log('mm',model.resourceId, model);
      mainTopo.$toPage({
        name: 'alarmHistoryPage',
        params: {
          resourceId: model.resourceId,
          detectorId: -1,
        },
        query: { excludeAlarmType: 'storm' },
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
      //配置详情
      mainTopo.$toPage({
        name: "resourceShow",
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
      snmpConnNewConfig.visible = true;
      mainTopo.snmpConnConfig = snmpConnNewConfig;
      break;

    case "ssh":
      const sshNewConfig = name2Config("ssh");
      sshNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      sshNewConfig.visible = true;
      mainTopo.sshConfig = sshNewConfig;
      break;

    case "snmp":
      // snmp 测试
      const snmpNewConfig = name2Config("snmp");
      snmpNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      // snmpNewConfig.props.visitKeyItems = JSON.parse(JSON.stringify(model.xxx));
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
      telnetNewConfig.visible = true;
      mainTopo.telnetConfig = telnetNewConfig;
      break;

    case "onvif":
      const onvifNewConfig = name2Config("onvif");
      onvifNewConfig.params.ipAddress = model.config.resourceInfo.ip;
      onvifNewConfig.visible = true;
      mainTopo.onvifConfig = onvifNewConfig;
      break;

    default:
      // mainTopo.$message.info('click ' + type);
      break;
  }
}

export const getNodes = (mainTopo, item) => {
  const model = item.getModel();

  let { config } = model;
  let result = [{
    label: "",
    onClick: void 0
  }];

  const nodes = mainTopo.graph.findAllByState("node", "selected").filter(item => !item.getModel()?.config.isVirtualNode);
  if (nodes.length >= 2) {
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

    setTimeout(() => {
      const menuContainer = document.getElementsByClassName("custom-topo-class")[0];
      menuContainer.style.opacity = 1;
    }, 100)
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
              // id: 1, label: "实时告警", id: 2, label: "性能详情",
              // id: 3, label: "配置详情", id: 4, label: "Ping",
              contextEvent(mainTopo, item.name, model);
              // switch (item.id) {
              //   // case 1:
              //   //   break;
              //   case 2:
              //     mainTopo.$toPage({
              //       name: "performanceDetail",
              //       params: {
              //         meta: model.resourceClass,
              //         id: model.resourceId
              //       }
              //     });
              //     break;
              //   case 3:
              //     mainTopo.$toPage({
              //       name: "resourceShow",
              //       params: {
              //         meta: model.resourceClass,
              //         id: model.resourceId,
              //         template: 'resource',
              //       }
              //     });
              //     break;
              //   default:
              //     mainTopo.$message.info('click ' + item.label);
              //     break;
              // }
            },
          })
        }
      })
    }


  }

  return result;

}

export default getNodes;

// { label: "前进(F)", disabled: true },
// { label: "重新加载(R)", divided: true, icon: "el-icon-refresh" },
// { label: "另存为(A)..." },
// { label: "打印(P)...", icon: "el-icon-printer" },
// { label: "投射(C)...", divided: true },
// {
//   label: "使用网页翻译(T)",
//   divided: true,
//   minWidth: 0,
//   children: [
//     { label: "翻译成简体中文" },
//     { label: "翻译成繁体中文" },
//   ],
// },
// {
//   label: "截取网页(R)",
//   minWidth: 0,
//   children: [
//     {
//       label: "截取可视化区域",
//       onClick: () => {
//         this.message = "截取可视化区域";
//         console.log("截取可视化区域");
//       },
//     },
//     { label: "截取全屏" },
//   ],
// },
// { label: "查看网页源代码(V)", icon: "el-icon-view" },
// { label: "检查(N)" },
