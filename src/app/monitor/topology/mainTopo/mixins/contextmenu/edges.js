export const getNodes = (mainTopo, item) => {
  const model = item.getModel();
  const { config } = model;

  let result = [];
  if (config) {
    config.contextMenuInfo.forEach(item => {
      if (item.checked) {
        console.log('model',model, model.resourceClass, model.resourceId);
        result.push({
          label: item.label,
          onClick: () => {
            // id: 1, label: "实时告警", id: 2, label: "性能详情",
            // id: 3, label: "配置详情", id: 4, label: "Ping",
            switch (item.id) {
              // case 1:
              //   break;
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

  return result;
}

export default getNodes;
