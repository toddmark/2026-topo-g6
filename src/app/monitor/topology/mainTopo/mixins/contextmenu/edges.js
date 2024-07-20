export const getNodes = (mainTopo, item) => {
  const model = item.getModel();
  let { config } = model;

  let result = [];
  const originContextMenu = [
    { id: 1, label: "当前告警", checked: true },
    { id: 2, label: "性能详情", checked: true },
    { id: 3, label: "配置详情", checked: true }];
  let RIGHT_MENU = [];
  const overContextMenu = mainTopo.$$hiteConfig.topo.config.edge.overContextMenu;
  if (overContextMenu) {
    RIGHT_MENU = overContextMenu.map(item => {
      return originContextMenu.find(originItem => originItem.id === item);
    })
  } else {
    RIGHT_MENU = originContextMenu
  }

  if (!overContextMenu) {
    if (!config.contextMenuInfo || config?.contextMenuInfo.length === 0) {
      config.contextMenuInfo = RIGHT_MENU;
    }
  } else {
    config.contextMenuInfo = RIGHT_MENU;
  }

  if (config) {
    config.contextMenuInfo.forEach(item => {
      if (item.checked) {
        result.push({
          label: item.label,
          onClick: () => {
            // id: 1, label: "实时告警", id: 2, label: "性能详情",
            // id: 3, label: "配置详情", id: 4, label: "Ping",
            switch (item.id) {
              case 1:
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
              case 2:
                mainTopo.$toPage({
                  name: "performanceDetail",
                  params: {
                    meta: model.resourceClass,
                    id: model.resourceId
                  }
                });
                break;
              case 3:
                mainTopo.$toPage({
                  name: "resourceView",
                  params: {
                    meta: model.resourceClass || "PhysicalLink",
                    template: 'resource',
                    id: model.resourceId,
                  }
                });
                // {name: 'resourceView',
                // params:{
                //   meta: data.row.resourceClass,
                //   template: 'resource',
                //   id: data.row.resourceId}}
                break;
              default:
                mainTopo.$message.info('click ' + item.label);
                break;
            }
          },
        })
      }
    })
  }

  setTimeout(() => {
    const menuContainer = document.getElementsByClassName("custom-topo-context")[0];
    menuContainer.style.opacity = 1;
  }, 100)

  return result;
}

export default getNodes;
