import G6 from "@antv/g6";
import { nodeLabelOptions, TOPO_EDGE, TOPO_QUADRATIC } from "../constant";
import store from "@/store/index";

export default function registryEdge(options = {}, unregister) {
  if (unregister) {
    G6.registerEdge(TOPO_NODE, {}, "image");
    return;
  }

  const labelColor = options.labelColor
    ? options.labelColor
    : store.getters.theme === "dark"
      ? "#ffffff"
      : "#262626";

  function afterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];
    const shape = group.get('children').filter(item => item.get('name') === 'edge-shape')[0];
    // const length = shape.getTotalLength();
    const mode = 'default';

    let { config, labelCfg, showLabel, stpStatus, workingState,
      alarmCount, maxLevel, style } = cfg;

    // alarmCount = 10;
    // maxLevel = 4;

    const centerImage = shape.getPoint(0.5);
    let { ifShowQuestMark, ifShowAdd } = cfg;
    if (ifShowQuestMark) {
      group.addShape('image', {
        attrs: {
          x: centerImage.x - 10,
          y: centerImage.y - 10,
          width: 20,
          height: 20,
          img: '/static/images/topo/question.svg',
        },
        name: "block-port-shape"
      })
    }

    if (ifShowAdd) {
      group.addShape("circle", {
        attrs: {
          x: centerImage.x,
          y: centerImage.y,
          r: 10,
          fill: "#9A9A9A",
          lineWidth: 1,
        },
        name: "circle-shape",
      });

      group.addShape("image", {
        attrs: {
          x: centerImage.x - 7,
          y: centerImage.y - 7,
          width: 14,
          height: 14,
          img: "/static/images/topo/linkPlus.svg",
        },
        name: "block-line-shape",
      });
    }


    /* 链路颜色逻辑处理
      1 workingState 链路通断
      2 stpStatus 阻塞状态
      3 用户自定义状态
      优先级 为 1 > 2 > 3
    */
    // path.attrs.lineDash = [4] || result.lineDash;

    let blockPoint = shape.getPoint(0.2);
    let showBlock = false;

    const totalLength = shape.getTotalLength();



    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
  }

  G6.registerEdge(TOPO_EDGE, {
    labelAutoRotate: true,
    afterDraw,
    update: undefined,
  }, "line");

  G6.registerEdge(TOPO_QUADRATIC, {
    labelAutoRotate: true,
    afterDraw,
    update: undefined,
  }, 'quadratic',);
}
