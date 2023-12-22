import G6 from "@antv/g6";

const TopoEdge = (options) => {
  const { labelColor, ref } = options;
  // 公共方法
  function afterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];
    console.log("🚀 ~ afterDraw ~ text:", text, group.getChildren())
    path.attrs.stroke = "#5dbc50";
    const { config } = cfg;
    if (config?.resourceInfo) {
      const { customLabel, metaClass, ip, fromPortName, toPortName, label } = config.resourceInfo;
      let resultText = '';
      const switchLabel = ref.config.linkLabelType;
      switch (switchLabel) {
        case "none":
          resultText = "";
          break;
        case "label":
          resultText = customLabel || label;
          break;
        case "meta":
          resultText = ref.__getMetaLabel(metaClass);
          break;
        case "port":
          resultText = fromPortName + '--' + toPortName;
          break;
        default:
          break;
      }
      if (text) {
        text.attrs.fill = labelColor;
        text.attrs.text = resultText;
      } else {
        const { startPoint, endPoint } = cfg;
        // group.addShape('text', {
        //   attrs: {
        //     x: startPoint.x + (endPoint.x - startPoint.x) / 2,
        //     y: startPoint.y + (endPoint.y - startPoint.y) / 2,
        //     fontWeight: 400,
        //     textAlign: 'center',
        //     textBaseline: 'middle',
        //     text: resultText,
        //     fill: labelColor,
        //     fontSize: 12,
        //   },
        //   // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
        //   // name: 'topo-edge-text-shape',
        //   name: "text-shape"
        // });
      }
    }



    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
  }

  G6.registerEdge(
    'topo-line',
    {
      labelAutoRotate: true,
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
    labelAutoRotate: true,
    afterDraw,
    update: undefined,
  }, 'quadratic',);

  G6.registerEdge('topo-polyline', {
    labelAutoRotate: true,
    afterDraw,
    update: undefined,
  }, 'polyline',);

  G6.registerEdge('topo-cubic', {
    labelAutoRotate: true,
    afterDraw,
    update: undefined,
  }, 'cubic',);

}
export default TopoEdge;
