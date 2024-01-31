import G6 from "@antv/g6";

const TopoEdge = (options) => {
  const { labelColor, ref } = options;
  // 公共方法
  function afterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];
    // console.log("🚀 ~ afterDraw ~ text:", text, group.getChildren())
    const { config, labelCfg, showLabel, stpStatus, workingState } = cfg;

    /* 链路颜色逻辑处理
      1 workingState 链路通断
      2 stpStatus 阻塞状态
      3 用户自定义状态
      优先级 为 1 > 2 > 3
    */
    if (workingState === "offline") {
      path.attrs.stroke = "#f00";
      path.attrs.lineDash = 1;
    } else if (stpStatus !== "0") {
      path.attrs.stroke = "#5dbc50";
      path.attrs.lineDash = [4];
    } else {
      path.attrs.stroke = "#5dbc50";
    }

    let resultText = '';
    let switchLabel = config?.linkLabelType || [];
    if (config?.resourceInfo) {
      // 物理链路
      let { customLabel, metaClass, ip, fromPortName, toPortName, label } = config.resourceInfo;

      if (switchLabel.length === 0) {
        resultText = "";
      }
      if (switchLabel.includes("label")) {
        resultText += customLabel
      }
      if (switchLabel.includes("port")) {
        if (!fromPortName) {
          fromPortName = "";
        }
        if (!toPortName) {
          toPortName = "";
        }
        const spaceHolder = '          ';
        resultText = fromPortName + spaceHolder + resultText + spaceHolder + toPortName;
      }
      // switch (switchLabel) {
      //   case "none":
      //     resultText = "";
      //     break;
      //   case "label":
      //     resultText += customLabel || label;
      //     break;
      //   // case "meta":
      //   //   resultText = ref.__getMetaLabel(metaClass);
      //   //   break;
      //   case "port":
      //     resultText += fromPortName + '                          ' + '' + toPortName;
      //     break;
      //   default:
      //     break;
      // }
    } else {
      // 示意链路
      resultText = showLabel ? cfg.label : "";
    }
    if (text) {
      text.attrs.fill = labelCfg?.style?.fill || labelColor;
      text.attrs.text = resultText;
    }

    const shape = group.get('children')[0];
    const midPoint = shape.getPoint(0.2);
    if (cfg.fromResourceId === 1567000000) {
      group.addShape('text', {
        attrs: {
          x: midPoint.x - 5,
          y: midPoint.y,
          textAlign: 'center',
          textBaseline: 'middle',
          text: 'B',
          fill: 'white',
          fontSize: 12,
        },
        name: "rm-text-shape"
      })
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
