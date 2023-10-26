// mainTopo is this
export const getNodes = (mainTopo, item) => {
  const model = item.getModel();
  const { config } = model;

  let result = [];
  if (config) {
    config.contextMenuInfo.forEach(item => {
      result.push({
        label: item,
        onClick: () => {
          mainTopo.$message.info('click ' + item);
        },
      })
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
