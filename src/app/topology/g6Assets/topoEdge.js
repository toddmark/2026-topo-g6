
// style: {
//   stroke: "#52BC47",
//   lineWidth: 2,
//   endArrow: false,
//   startArrow: false,
//   lineAppendWidth: 20,
// },
// labelCfg: {
//   style: {
//     fill: "#fff",
//     fontSize: 14,
//   },
// },
import G6 from "@antv/g6";

const TopoEdge = (topoConfig) => {
  G6.registerEdge(
    'topo-edge',
    {
      /**
       * 绘制后的附加操作，默认没有任何操作
       * @param  {Object} cfg 边的配置项
       * @param  {G.Group} group 图形分组，边中的图形对象的容器
       */
      afterDraw(cfg, group) {
        const path = group.getChildren()[0];
        const text = group.getChildren()[1];
        console.log("🚀 ~ afterDraw ~ text:", group.getChildren(), topoConfig)
        // path.attrs.stroke = "00B5FF";
        if (text) {
          text.attrs.fill = topoConfig.labelColor;
        }
        // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为创建边的时候，需要将边放在最底部
        group.toBack();
      },
      /**
       * 更新边，包含文本
       * @override
       * @param  {Object} cfg 边的配置项
       * @param  {Edge} edge 边
       */
      update: undefined,
      /**
       * 更新边后的操作，一般同 afterDraw 配合使用
       * @override
       * @param  {Object} cfg 边的配置项
       * @param  {Edge} edge 边
       */
    },
    'line',
  );
}
export default TopoEdge;
