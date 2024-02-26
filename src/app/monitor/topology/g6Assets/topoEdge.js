import G6 from "@antv/g6";
import { formatEdgeColor } from "./utils";


const TopoEdge = (options) => {
  const { labelColor, ref } = options;
  // 公共方法
  function afterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];

    const { config, labelCfg, showLabel, stpStatus, workingState } = cfg;

    /* 链路颜色逻辑处理
      1 workingState 链路通断
      2 stpStatus 阻塞状态
      3 用户自定义状态
      优先级 为 1 > 2 > 3
    */
    const result = formatEdgeColor(cfg);
    path.attrs.stroke = result.stroke;
    path.attrs.lineDash = result.lineDash;

    const shape = group.get('children')[0];
    let blockPoint = shape.getPoint(0.2);
    let showBlock = false;

    if(stpStatus ==="T") {
      blockPoint = shape.getPoint(0.4);
      showBlock = true;
    } else if(stpStatus === "F") {
      blockPoint = shape.getPoint(0.6);
      showBlock = true;
    }

    if(showBlock) {
      group.addShape('circle', {
        attrs: {
          x: blockPoint.x - 5,
          y: blockPoint.y,
          r: 10,
          fill: '#a8a8a8',
        },
        name: "block-circle-shape"
      })
    }

    if (cfg.fromResourceId === 1567000000) {
      group.addShape('text', {
        attrs: {
          x: blockPoint.x - 5,
          y: blockPoint.y,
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
