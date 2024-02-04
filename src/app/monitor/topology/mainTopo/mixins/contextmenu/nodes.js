// this: mainTopo
export const getNodes = (mainTopo, item) => {
  const model = item.getModel();
  const { config } = model;

  let result = [];
  if (config) {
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
                  name: "resourceShow",
                  params: {
                    meta: model.resourceClass,
                    id: model.resourceId,
                    template: 'resource',
                  }
                });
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
