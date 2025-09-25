import G6 from "@antv/g6";
import { nodeLabelOptions, TOPO_EDGE, TOPO_QUADRATIC } from "../constant";
import store from "@/store/index";

const addBlock = (args = {}) => {
  const { G6UtilIns, group, shape, cfg } = args;
  const { stpStatus } = cfg;
  const { graph } = G6UtilIns;
  let blockPoint = shape.getPoint(0.2);
  const totalLength = shape.getTotalLength();

  let pointValue = 0.2;
  if (totalLength <= 200) {
    pointValue = 0.4;
  } else if (totalLength <= 250 && totalLength > 200) {
    pointValue = 0.35;
  } else if (totalLength <= 300 && totalLength > 250) {
    pointValue = 0.3;
  } else if (totalLength <= 400 && totalLength > 300) {
    pointValue = 0.3;
  } else if (totalLength <= 500 && totalLength > 400) {
    pointValue = 0.3;
  } else if (totalLength > 500 && totalLength <= 1200) {
    const ratio = Math.round((totalLength - 200) / 100);
    pointValue = 0.2 - ratio * 0.01;
  } else {
    const ratio = Math.round((totalLength - 1200) / 500);
    pointValue = 0.1 - ratio * 0.005;
    if (pointValue < 0.05) {
      pointValue = 0.05;
    }
  }

  if (stpStatus === "F") {
    blockPoint = shape.getPoint(pointValue);
  } else if (stpStatus === "T") {
    blockPoint = shape.getPoint(1 - pointValue);
  }

  let isHubLink = false;
  if (graph) {
    const source = graph.findById(cfg.source);
    const target = graph.findById(cfg.target);
    if (source || target) {
      isHubLink =
        source?.getModel().resourceClass === "hubDevice" ||
        target?.getModel().resourceClass === "hubDevice";
    }
  }

  if (!isHubLink) {
    group.addShape("image", {
      attrs: {
        x: blockPoint.x - 10,
        y: blockPoint.y - 10,
        width: 20,
        height: 20,
        img: require("@static/images/topo/blockPort.svg"),
      },
      name: "block-port-shape",
    });

    const middlePoint = shape.getPoint(0.55);

    // group.addShape("image", {
    //   attrs: {
    //     x: middlePoint.x - 10,
    //     y: middlePoint.y - 10,
    //     width: 20,
    //     height: 20,
    //     img: require("@static/images/topo/blockLine.svg"),
    //   },
    //   name: "block-line-shape",
    // });
  }
};

export default function registryEdge(options = {}, unregister) {
  if (unregister) {
    G6.registerEdge(TOPO_NODE, {}, "image");
    return;
  }

  const { G6UtilIns } = options;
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
      alarmCount, maxLevel, style, showPortName, fromPortAbbr, toPortAbbr } = cfg;

    // alarmCount = 10;
    // maxLevel = 4;

    const centerImage = shape.getPoint(0.5);
    let { ifShowQuestMark, ifShowAdd, ifShowBlock } = cfg;

    if (ifShowQuestMark) {
      group.addShape('image', {
        attrs: {
          x: centerImage.x - 10,
          y: centerImage.y - 10,
          width: 20,
          height: 20,
          img: require('@static/images/topo/question.svg'),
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
          img: require("@static/images/topo/linkPlus.svg"),
        },
        name: "block-line-shape",
      });
    }

    if (showPortName) {
      const pointValue = 0.2;
      const fromPoint = shape.getPoint(pointValue);
      if (fromPortAbbr) {
        const fromPortText = group.addShape('text', {
          zIndex: 99,
          attrs: {
            x: fromPoint.x + 2,
            y: fromPoint.y,
            textAlign: 'center',
            textBaseline: 'middle',
            text: fromPortAbbr,
            fill: labelColor,
            fontSize: 12,
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: 'fromPortName-text-shape',
        });

        const fromPortTextSize = fromPortText.getBBox();
        const textColor = fromPortText.attr('fill');
        group.addShape('rect', {
          attrs: {
            width: fromPortTextSize.width + 4,
            height: fromPortTextSize.height + 4,
            x: fromPoint.x - fromPortTextSize.width / 2,
            y: fromPoint.y - fromPortTextSize.height / 2 - 3,
            fill: '#ffffff',
            stroke: '#66bc57',
            opacity: 0.4
          },
          name: "fromPortName-text-rect"
        })
      }

      if (toPortAbbr) {

        const toPoint = shape.getPoint(1 - pointValue);

        const toPointText = group.addShape('text', {
          zIndex: 99,
          attrs: {
            x: toPoint.x + 2,
            y: toPoint.y,
            textAlign: 'center',
            textBaseline: 'middle',
            text: toPortAbbr,
            fill: labelColor,
            fontSize: 12,
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: 'toPortName-text-shape',
        });

        const toPointTextSize = toPointText.getBBox();
        const textColor = toPointText.attr('fill');
        group.addShape('rect', {
          attrs: {
            width: toPointTextSize.width + 4,
            height: toPointTextSize.height + 4,
            x: toPoint.x - toPointTextSize.width / 2,
            y: toPoint.y - toPointTextSize.height / 2 - 3,
            fill: '#ffffff',
            stroke: '#66bc57',
            opacity: 0.4,
          },
          name: "toPortName-text-rect"
        })
      }

    }

    if (ifShowBlock) {
      addBlock({ G6UtilIns, group, shape, cfg });
    }

    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
    group.sort();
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
