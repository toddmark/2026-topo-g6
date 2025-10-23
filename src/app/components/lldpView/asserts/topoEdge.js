import G6 from "@antv/g6";
import {
  formatEdgeColor,
  formatTextColor,
  formatComboCollapsedEdgeColor,
} from "@/app/monitor/topology/g6Assets/utils.js";
import { getPosIndex } from "./utils";


/**
 * ! 线路的 label 逻辑与 topoNode 不同:
 * ! 线路是通过修改 label 内容来间接达到控制显示的，
 * ! 而 topoNode 则是直接获取label 相关配置去渲染 text shape
 *
 */

const TopoEdge = (options, unregister) => {

  if (unregister) {
    G6.registerEdge('lldp-topo-line', {}, 'line');
    G6.registerEdge('lldp-topo-quadratic', {}, 'quadratic');
    G6.registerEdge('lldp-topo-polyline', {}, 'polyline');
    G6.registerEdge('lldp-topo-cubic', {}, 'cubic');
    G6.registerEdge('lldp-line', {}, 'line');
    return;
  }

  const { labelColor, alarmLevel, ref, ALARMLEVEL: AlarmLevel } = options;

  // 公共方法

  function renderBreathShape(cfg, group) {
    let { id, width, height, img, label,
      showLabel, showHalo, style, resourceId, x, y,
      alarmCount, performanceValue, config, maxLevel } = cfg;
    const shape = group.get('children').filter(item => item.get('name') === 'edge-shape')[0];

    const alarmCircle = shape.getPoint(0.5);
    width = 20;
    height = 20;
    x = alarmCircle.x;
    y = alarmCircle.y;


    const circleBg = ['', '#44b2ff', '#f2eb40', '#f88240', '#ac2de9', '#f84040',];

    const back1 = group.addShape('circle', {
      zIndex: -3,
      attrs: {
        x,
        y,
        r: 20 * width / 50,
        fill: circleBg[maxLevel || 1],
        opacity: 0.5,
      },
      // must be assigned in G6 3.3 and later versions. it can be any string you want
      // but should be unique in a custom item type
      name: 'back1-shape',
    });

    group.sort(); // 排序，根据zIndex 排序
    const delayBase = Math.random() * 2000;
    let zoom = ref?.graph?.getZoom();

    if (zoom < 0.5) {
      zoom = 1 / zoom / 4;
    } else {
      zoom = 1;
    }

    back1.animate(
      (ratio) => {
        // 每一帧的操作，入参 ratio：这一帧的比例值（Number）。返回值：这一帧需要变化的参数集（Object）。
        // 先变大、再变小

        const diff = ratio <= 0.5 ? ratio : (1 - ratio);
        let radius = width;
        // 返回这一帧需要变化的参数集，这里只包含了半径

        let finalR = Math.round(radius * diff * 2 * zoom);
        if (finalR < 20 * width / 50) {
          finalR = 20 * width / 50;
        }
        return {
          r: finalR > 50 * width / 50 ? 50 * width / 50 : finalR,
          opacity: 0.5,
        };
      },
      {
        repeat: true, // 循环
        duration: 4000,
        easing: 'easeCubic',
        delay: delayBase, // 无延迟
      },
    );

  }

  function renderComboEdge(cfg, group) {
    const shape = group.get("children")[0];
    const mode = ref.graph?.getCurrentMode() || "default";
    const alarmCircle = shape.getPoint(0.5);
    const alarmCount = cfg.attrs.alarmCount;
    const maxLevel = cfg.attrs.maxLevel;
    if (alarmCount > 0 && mode === "default") {
      if (maxLevel >= alarmLevel) {
        group.addShape("marker", {
          attrs: {
            x: alarmCircle.x,
            y: alarmCircle.y,
            r: 10,
            fill: AlarmLevel[maxLevel]?.color || "#f00",
            symbol: "circle",
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: "combo-edge-alarm-marker-shape",
        });
      }

      group.addShape("text", {
        attrs: {
          x: alarmCircle.x,
          y: alarmCircle.y + 2,
          textAlign: "center",
          textBaseline: "middle",
          text: Number(alarmCount) > 99 ? 99 : alarmCount,
          fill: "white",
          fontSize: 12,
        },
        // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
        name: "combo-edge-alarm-text-shape",
      });
    }

    const result = formatComboCollapsedEdgeColor(cfg, {
      AlarmLevel,
      alarmFilter: alarmLevel,
    });
    shape.attrs.stroke = result.stroke;

    if (cfg.attrs.deviceOff && (alarmCount === 0 || alarmCount === null)) {
      const path = group.getChildren()[0];
      path.attrs.lineDash = [10, 2, 2, 4];
    }
    // 在编辑折线时某些情况会出现 虚线变实线，在最后输出的地方拦截处理
    if (result.lineDash === 4) {
      shape.attrs.lineDash = [4];
    }
    group.toBack();
  }

  function afterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];
    const shape = group.get('children').filter(item => item.get('name') === 'edge-shape')[0];
    // const length = shape.getTotalLength();
    const mode = ref.graph?.getCurrentMode() || 'default';

    let {
      config,
      labelCfg,
      showLabel,
      stpStatus,
      workingState,
      alarmCount,
      maxLevel,
      style,
      id,
      isComboEdge,
      attrs,
      deviceOff,
    } = cfg;

    if (isComboEdge && attrs && attrs.collapsedEdges) {
      renderComboEdge(cfg, group);
      return;
    }

    // 告警动画处理
    // const alarmCircle = shape.getPoint(0.5);

    // if (alarmCount > 0 && mode === 'default') {
    // // if (alarmCount > 0) {
    //   // alarmLevel = 0 气泡
    //   if (maxLevel && maxLevel >= alarmLevel) {
    //     renderBreathShape(cfg, group);
    //   }

    //   if (maxLevel >= alarmLevel && alarmCount !== null) {
    //     group.addShape("marker", {
    //       attrs: {
    //         x: alarmCircle.x,
    //         y: alarmCircle.y,
    //         r: 10,
    //         fill: AlarmLevel[maxLevel]?.color || "#f00",
    //         symbol: "circle",
    //         cursor: "pointer",
    //       },
    //       // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
    //       name: "edge-alarm-marker-shape",
    //     });

    //     group.addShape("text", {
    //       attrs: {
    //         x: alarmCircle.x,
    //         y: alarmCircle.y + 1,
    //         textAlign: "center",
    //         textBaseline: "middle",
    //         text: Number(alarmCount) > 99 ? 99 : alarmCount,
    //         fill: "white",
    //         fontSize: 12,
    //         cursor: "pointer",
    //       },
    //       // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
    //       name: "edge-alarm-text-shape",
    //     });
    //   }
    // }

    /* 链路颜色逻辑处理
      1 workingState 链路通断
      2 stpStatus 阻塞状态
      3 用户自定义状态
      优先级 为 1 > 2 > 3
    */
    const result = formatEdgeColor(cfg, { AlarmLevel, alarmFilter: alarmLevel });
    path.attrs.stroke = result.stroke;
    // 在编辑折线时某些情况会出现 虚线变实线，在最后输出的地方拦截处理
    if (result.lineDash === 4) {
      path.attrs.lineDash = [4];
    }

    if(ref.noDiscoveryTopoLines && ref.noDiscoveryTopoLines.findIndex(item => item  + '-edge' === id) >= 0) {
      const middlePoint = shape.getPoint(0.5);

      group.addShape('circle', {
        attrs: {
          x: middlePoint.x,
          y: middlePoint.y,
          r: 10,
          fill: result.stroke,
          lineWidth: 1
        },
        // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
        name: 'circle-shape',
      })

      group.addShape('image', {
        attrs: {
          x: middlePoint.x - 7,
          y: middlePoint.y - 7,
          width: 14,
          height: 14,
          img: require('@static/images/topo/lineHelp.svg'),
        },
        name: "block-line-shape"
      })
    }

    let blockPoint = shape.getPoint(0.2);
    let showBlock = false;

    const totalLength = shape.getTotalLength();
    if (mode === 'default' && !ref.isDraging) {
      let pointValue = 0.2;
      if (totalLength <= 200) {
        pointValue = 0.4
      } else if (totalLength <= 250 && totalLength > 200) {
        pointValue = 0.35
      } else if (totalLength <= 300 && totalLength > 250) {
        pointValue = 0.3
      } else if (totalLength <= 400 && totalLength > 300) {
        pointValue = 0.3
      } else if (totalLength <= 500 && totalLength > 400) {
        pointValue = 0.3
      } else if (totalLength > 500 && totalLength <= 1200) {
        const ratio = Math.round((totalLength - 200) / 100);
        pointValue = 0.2 - ratio * 0.01
      } else {
        const ratio = Math.round((totalLength - 1200) / 500);
        pointValue = 0.1 - ratio * 0.005
        if (pointValue < 0.05) {
          pointValue = 0.05;
        }
      }

      const { fromId, toId } = cfg;
      if (stpStatus === "F") {
        blockPoint = shape.getPoint(pointValue);
        showBlock = true;
      } else if (stpStatus === "T") {
        blockPoint = shape.getPoint(1 - pointValue);
        showBlock = true;
      }

      let isHubLink = false;
      if (ref && ref.graph) {
        const source = ref.graph.findById(cfg.source);
        const target = ref.graph.findById(cfg.target);
        if (source || target) {
          isHubLink = source?.getModel().resourceClass === 'hubDevice' || target?.getModel().resourceClass === 'hubDevice';
        }
      }

      if (showBlock && !isHubLink) {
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
      }
    }

    // 折线锚点逻辑
    if (cfg.type.includes('polyline')) {

      if (cfg.anchorPos) {

        let wantPos = getPosIndex(cfg.anchorPos, shape);

        const target = shape.getPoint(wantPos / 200);
        group.addShape('circle', {
          attrs: {
            width: 4 + style.lineWidth / 2,
            height: 4 + style.lineWidth / 2,
            fill: result.stroke || '#66bc57',
            x: target.x,
            y: target.y,
            r: 3,
            cursor: "pointer",
            posIndex: wantPos
          },
          name: "mousemove-anchor"
        });
      }

      if (cfg.controlPoints) {

        const state = group.cfg.item.hasState("selected");

        // 编辑态高亮
        if (mode === 'editNode') {

          for (let i = 0; i < cfg.controlPoints.length; i++) {
            group.addShape('circle', {
              attrs: {
                r: 3 + style.lineWidth,
                fill: result.stroke || '#66bc57',
                x: cfg.controlPoints[i].x,
                y: cfg.controlPoints[i].y,
                cursor: "pointer",
                posIndex: cfg.controlPoints[i].posIndex,
                opacity: 1,
              },
              name: `${i}-pointer-anchor`
            });
          }
        }
      }

    }

    if (cfg?.config?.resourceInfo) {
      const { fromPortName, toPortName, fromPortAbbr, toPortAbbr } = config.resourceInfo;
      const result = formatEdgeColor(cfg, { AlarmLevel, alarmFilter: alarmLevel });

      let pointValue = 0.3;
      if (totalLength <= 300) {
        pointValue = pointValue
      } else if (totalLength > 300 && totalLength <= 1200) {
        const ratio = Math.round((totalLength - 200) / 100);
        pointValue = pointValue - ratio * 0.01
      } else {
        const ratio = Math.round((totalLength - 1200) / 500);
        pointValue = 0.15 - ratio * 0.005
        if (pointValue < 0.05) {
          pointValue = 0.05;
        }
      }

      const fromPoint = shape.getPoint(pointValue);
      let showPort = config.linkLabelType?.includes("port") || false;

      if ((fromPortAbbr || fromPortName) && showPort) {
        const fromPortText = group.addShape('text', {
          zIndex: 99,
          attrs: {
            x: fromPoint.x + 2,
            y: fromPoint.y,
            textAlign: 'center',
            textBaseline: 'middle',
            text: fromPortAbbr || fromPortName,
            fill: formatTextColor({
              fill: style?.text?.color || labelColor,
              ref,
            }),
            fontFamily: "monospace", //  解决残影
            fontSize: config?.fontSize || 12,
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: 'fromPortName-text-shape',
        });

        const fromPortTextSize = fromPortText.getBBox();
        const textColor = fromPortText.attr('fill');
        group.addShape('rect', {
          attrs: {
            width: fromPortTextSize.width + 4,
            height: fromPortTextSize.height + 8,
            x: fromPoint.x - fromPortTextSize.width / 2,
            y: fromPoint.y - fromPortTextSize.height / 2 - 5,
            fill: "#ffffff",
            stroke: result.stroke || '#66bc57',
            opacity: 0.4,
          },
          name: "fromPortName-text-rect"
        })
      }

      if ((toPortAbbr || toPortName) && showPort) {
        const toPoint = shape.getPoint(1 - pointValue);

        const toPointText = group.addShape('text', {
          zIndex: 99,
          attrs: {
            x: toPoint.x + 2,
            y: toPoint.y,
            textAlign: 'center',
            textBaseline: 'middle',
            text: toPortAbbr || toPortName,
            fill: formatTextColor({
              fill: style?.text?.color || labelColor,
              ref,
            }),
            fontFamily: "monospace", //  解决残影
            fontSize: config?.fontSize || 12,
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: 'toPortName-text-shape',
        });

        const toPointTextSize = toPointText.getBBox();
        const textColor = toPointText.attr('fill');
        group.addShape('rect', {
          attrs: {
            width: toPointTextSize.width + 4,
            height: toPointTextSize.height + 8,
            x: toPoint.x - toPointTextSize.width / 2,
            y: toPoint.y - toPointTextSize.height / 2 - 5,
            fill: "#ffffff",
            stroke: result.stroke || '#66bc57',
            opacity: 0.4,
          },
          name: "toPortName-text-rect"
        })
      }
    }

    if (
      deviceOff &&
      (alarmCount === 0 || alarmCount === null || alarmCount === undefined)
    ) {
      const path = group.getChildren()[0];
      path.attrs.lineDash = [10, 2, 2, 4];
      // let deviceOffImg = shape.getPoint(0.5);
      // group.addShape('image', {
      //   attrs: {
      //     x: deviceOffImg.x - 10,
      //     y: deviceOffImg.y - 10,
      //     width: 20,
      //     height: 20,
      //     img: '/static/images/topo/deviceOff.svg',
      //   },
      //   name: "device-off-shape"
      // })
    }

    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
    group.sort();
  }

  function setState(name, value, edge) {
    const { style } = edge.getModel();
    const group = edge.getContainer();
    const path = group.find(ele => ele.get('name') === 'edge-shape');

    if (name === 'selected') {
      let lineWidth = style.lineWidth ? style.lineWidth : 1
      path.attr('lineWidth', value ? lineWidth + 3 : lineWidth)
    }
  }

  function lldpAfterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];
    const shape = group.get('children').filter(item => item.get('name') === 'edge-shape')[0];
    // const length = shape.getTotalLength();
    const mode = ref.graph?.getCurrentMode() || 'default';

    let { config, labelCfg, showLabel, stpStatus, workingState,
      style } = cfg;

    const middlePoint = shape.getPoint(0.5);

    group.addShape('circle', {
      attrs: {
        x: middlePoint.x,
        y: middlePoint.y,
        r: 10,
        fill: '#9A9A9A',
        lineWidth: 1
      },
      // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
      name: 'circle-shape',
    })

    group.addShape('image', {
      attrs: {
        x: middlePoint.x - 7,
        y: middlePoint.y - 7,
        width: 14,
        height: 14,
        img: require('@static/images/topo/linkPlus.svg'),
      },
      name: "block-line-shape"
    })
    let showPort = config.linkLabelType?.includes("port") || false;
    if ((cfg.fromPortName || cfg.portDesc) && showPort) {
      const totalLength = shape.getTotalLength();
      const fromPortName = cfg.fromPortName
      const toPortName = cfg.portDesc

      let pointValue = 0.3;
      if (totalLength <= 300) {
        pointValue = pointValue
      } else if (totalLength > 300 && totalLength <= 1200) {
        const ratio = Math.round((totalLength - 200) / 100);
        pointValue = pointValue - ratio * 0.01
      } else {
        const ratio = Math.round((totalLength - 1200) / 500);
        pointValue = 0.15 - ratio * 0.005
        if (pointValue < 0.05) {
          pointValue = 0.05;
        }
      }
      const result = formatEdgeColor(cfg, { AlarmLevel, alarmFilter: alarmLevel });

      const fromPoint = shape.getPoint(pointValue);

      if (fromPortName) {
        const fromPortText = group.addShape('text', {
          zIndex: 99,
          attrs: {
            x: fromPoint.x + 2,
            y: fromPoint.y,
            textAlign: 'center',
            textBaseline: 'middle',
            text: fromPortName,
            fill: formatTextColor({
              fill: style?.text?.color || labelColor,
              ref,
            }),
            fontFamily: "monospace", //  解决残影
            fontSize: config?.fontSize || 12,
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: 'fromPortName-text-shape',
        });

        const fromPortTextSize = fromPortText.getBBox();
        const textColor = fromPortText.attr('fill');
        group.addShape('rect', {
          attrs: {
            width: fromPortTextSize.width + 4,
            height: fromPortTextSize.height + 8,
            x: fromPoint.x - fromPortTextSize.width / 2,
            y: fromPoint.y - fromPortTextSize.height / 2 - 5,
            fill: "#ffffff",
            stroke: result.stroke || '#66bc57',
            opacity: 0.4,
          },
          name: "fromPortName-text-rect"
        })
      }

      if (toPortName) {

        const toPoint = shape.getPoint(1 - pointValue);

        const toPointText = group.addShape('text', {
          zIndex: 99,
          attrs: {
            x: toPoint.x + 2,
            y: toPoint.y,
            textAlign: 'center',
            textBaseline: 'middle',
            text: toPortName,
            fill: formatTextColor({
              fill: style?.text?.color || labelColor,
              ref,
            }),
            fontFamily: "monospace", //  解决残影
            fontSize: config?.fontSize || 12,
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: 'toPortName-text-shape',
        });

        const toPointTextSize = toPointText.getBBox();
        const textColor = toPointText.attr('fill');
        group.addShape('rect', {
          attrs: {
            width: toPointTextSize.width + 4,
            height: toPointTextSize.height + 8,
            x: toPoint.x - toPointTextSize.width / 2,
            y: toPoint.y - toPointTextSize.height / 2 - 5,
            fill: "#ffffff",
            stroke: result.stroke || '#66bc57',
            opacity: 0.4,
          },
          name: "toPortName-text-rect"
        })
      }
    }

    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
    group.sort();
  }

  function lldpQuadraticAfterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const shape = group.get('children').filter(item => item.get('name') === 'edge-shape')[0];
    const mode = ref.graph?.getCurrentMode() || 'default';

    let { config, style, stpStatus } = cfg;

    let showPort = config.linkLabelType?.includes("port") || false;
    if ((cfg.fromPortName || cfg.portDesc) && showPort) {
      const totalLength = shape.getTotalLength();
      const fromPortName = cfg.fromPortName
      const toPortName = cfg.portDesc

      let pointValue = 0.3;
      if (totalLength <= 300) {
        pointValue = pointValue
      } else if (totalLength > 300 && totalLength <= 1200) {
        const ratio = Math.round((totalLength - 200) / 100);
        pointValue = pointValue - ratio * 0.01
      } else {
        const ratio = Math.round((totalLength - 1200) / 500);
        pointValue = 0.15 - ratio * 0.005
        if (pointValue < 0.05) {
          pointValue = 0.05;
        }
      }

      const fromPoint = shape.getPoint(pointValue);

      if (fromPortName) {

        const fromPortText = group.addShape('text', {
          zIndex: 99,
          attrs: {
            x: fromPoint.x + 2,
            y: fromPoint.y,
            textAlign: 'center',
            textBaseline: 'middle',
            text: fromPortName,
            fill: formatTextColor({
              fill: style?.text?.color || labelColor,
              ref,
            }),
            fontFamily: "monospace", //  解决残影
            fontSize: config?.fontSize || 12,
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: 'fromPortName-text-shape',
        });

        const fromPortTextSize = fromPortText.getBBox();
        group.addShape('rect', {
          attrs: {
            width: fromPortTextSize.width + 4,
            height: fromPortTextSize.height + 8,
            x: fromPoint.x - fromPortTextSize.width / 2,
            y: fromPoint.y - fromPortTextSize.height / 2 - 5,
            fill: "#ffffff",
            stroke: result.stroke || '#66bc57',
            opacity: 0.4,
          },
          name: "fromPortName-text-rect"
        })
      }

      if (toPortName) {

        const toPoint = shape.getPoint(1 - pointValue);

        const toPointText = group.addShape('text', {
          zIndex: 99,
          attrs: {
            x: toPoint.x + 2,
            y: toPoint.y,
            textAlign: 'center',
            textBaseline: 'middle',
            text: toPortName,
            fill: formatTextColor({
              fill: style?.text?.color || labelColor,
              ref,
            }),
            fontFamily: "monospace", //  解决残影
            fontSize: config?.fontSize || 12,
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: 'toPortName-text-shape',
        });

        const toPointTextSize = toPointText.getBBox();
        const textColor = toPointText.attr('fill');
        group.addShape('rect', {
          attrs: {
            width: toPointTextSize.width + 4,
            height: toPointTextSize.height + 8,
            x: toPoint.x - toPointTextSize.width / 2,
            y: toPoint.y - toPointTextSize.height / 2 - 5,
            fill: "#ffffff",
            stroke: result.stroke || '#66bc57',
            opacity: 0.4,
          },
          name: "toPortName-text-rect"
        })
      }
    }

    const result = formatEdgeColor(cfg, { AlarmLevel, alarmFilter: alarmLevel });
    path.attrs.stroke = result.stroke;
    // 在编辑折线时某些情况会出现 虚线变实线，在最后输出的地方拦截处理
    if (result.lineDash === 4) {
      path.attrs.lineDash = [4];
    }

    let blockPoint = shape.getPoint(0.2);
    let showBlock = false;

    const totalLength = shape.getTotalLength();
    if (mode === 'default' && !ref.isDraging) {
      let pointValue = 0.2;
      if (totalLength <= 200) {
        pointValue = 0.4
      } else if (totalLength <= 250 && totalLength > 200) {
        pointValue = 0.35
      } else if (totalLength <= 300 && totalLength > 250) {
        pointValue = 0.3
      } else if (totalLength <= 400 && totalLength > 300) {
        pointValue = 0.3
      } else if (totalLength <= 500 && totalLength > 400) {
        pointValue = 0.3
      } else if (totalLength > 500 && totalLength <= 1200) {
        const ratio = Math.round((totalLength - 200) / 100);
        pointValue = 0.2 - ratio * 0.01
      } else {
        const ratio = Math.round((totalLength - 1200) / 500);
        pointValue = 0.1 - ratio * 0.005
        if (pointValue < 0.05) {
          pointValue = 0.05;
        }
      }

      if (stpStatus === "F") {
        blockPoint = shape.getPoint(pointValue);
        showBlock = true;
      } else if (stpStatus === "T") {
        blockPoint = shape.getPoint(1 - pointValue);
        showBlock = true;
      }

      if (showBlock) {
        group.addShape('image', {
          attrs: {
            x: blockPoint.x - 10,
            y: blockPoint.y - 10,
            width: 20,
            height: 20,
            img: '/static/images/topo/blockPort.svg',
          },
          name: "block-port-shape"
        })
      }
    }

    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
    group.sort();
  }

  G6.registerEdge(
    'lldp-line',
    {
      labelAutoRotate: true,
      /**
       * 绘制后的附加操作，默认没有任何操作
       * @param  {Object} cfg 边的配置项
       * @param  {G.Group} group 图形分组，边中的图形对象的容器
       */
      afterDraw: lldpAfterDraw,
      setState,
      /**
       * 更新边，包含文本
       * @override
       * @param  {Object} cfg 边的配置项
       * @param  {Edge} edge 边
       */
      update: undefined,
      // update: (e,item) => {
      //   console.log("🚀 ~ TopoEdge ~ e,item:", e,item)
      // },
    },
    'line',
  );

  G6.registerEdge(
    'lldp-topo-line',
    {
      labelAutoRotate: true,
      /**
       * 绘制后的附加操作，默认没有任何操作
       * @param  {Object} cfg 边的配置项
       * @param  {G.Group} group 图形分组，边中的图形对象的容器
       */
      afterDraw,
      setState,
      /**
       * 更新边，包含文本
       * @override
       * @param  {Object} cfg 边的配置项
       * @param  {Edge} edge 边
       */
      update: undefined,
      // update: (e,item) => {
      //   console.log("🚀 ~ TopoEdge ~ e,item:", e,item)
      // },
    },
    'line',
  );

  G6.registerEdge('lldp-topo-quadratic', {
    labelAutoRotate: true,
    afterDraw,
    setState,
    update: undefined,
  }, 'quadratic',);

  G6.registerEdge('lldp-quadratic', {
    labelAutoRotate: true,
    afterDraw: lldpQuadraticAfterDraw,
    setState,
    update: undefined,
  }, 'quadratic',);

  G6.registerEdge('lldp-topo-polyline', {
    labelAutoRotate: true,
    afterDraw,
    setState,
    update: undefined,
  }, 'polyline',);

  G6.registerEdge('lldp-topo-cubic', {
    labelAutoRotate: true,
    afterDraw,
    setState,
    update: undefined,
  }, 'cubic',);

  // G6.registerEdge('lldp-topo-arc', {
  //   labelAutoRotate: true,
  //   afterDraw,
  //   setState,
  //   update: undefined,
  // }, 'arc',);

}
export default TopoEdge;
