import G6 from "@antv/g6";

const TopoEdge = (options) => {
  const { labelColor, ref } = options;
  // 公共方法
  function afterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];
    path.attrs.stroke = "#5dbc50";
    const { config } = cfg;
    if (text) {
      text.attrs.fill = labelColor;
      if (config.resourceInfo) {
        const switchLabel = ref.config.linkLabelType;
        const { customLabel, metaClass, ip, fromPortName, toPortName } = config.resourceInfo;
        // console.log("🚀 ~ afterDraw ~ config.resourceInfo:", config.resourceInfo)
        switch (switchLabel) {
          case "none":
            text.attrs.text = "";
            break;
          case "label":
            text.attrs.text = customLabel;
            break;
          case "meta":
            text.attrs.text = ref.__getMetaLabel(metaClass);
            break;
          case "port":
            text.attrs.text = fromPortName + '--' + toPortName;
            break;
          default:
            break;
        }
      }
    }



    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
  }

  G6.registerEdge(
    'topo-line',
    {
      /**
       * 绘制后的附加操作，默认没有任何操作
       * @param  {Object} cfg 边的配置项
       * @param  {G.Group} group 图形分组，边中的图形对象的容器
       */
      afterDraw,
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

  G6.registerEdge('topo-quadratic', {
    afterDraw,
    update: undefined,
  }, 'quadratic',);

  G6.registerEdge('topo-polyline', {
    afterDraw,
    update: undefined,
  }, 'polyline',);

  G6.registerEdge('topo-cubic', {
    afterDraw,
    update: undefined,
  }, 'cubic',);

}
export default TopoEdge;
