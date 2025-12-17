
/**
 * 中间告警文字 name: "edge-alarm-text-shape",
 */
import G6 from "@antv/g6";
import {
  formatEdgeColor,
  formatComboCollapsedEdgeColor,
  getPosIndex,
  formatTextColor,
} from "./utils";
import EdgeTool from "../g6Class/edgeClass/edge.c";
import { LLDP_STATE } from "../childComps/lldp/topoGraph/utils/constant";
import { isLLDPLink } from "../childComps/lldp/topoGraph/utils/lldpData";



/**
 * ! 线路的 label 逻辑与 topoNode 不同:
 * ! 线路是通过修改 label 内容来间接达到控制显示的，
 * ! 而 topoNode 则是直接获取label 相关配置去渲染 text shape
 *
 */

const TopoEdge = (options, unregister) => {
  if (unregister) {
    G6.registerEdge("topo-line", {}, "line");
    G6.registerEdge("topo-line-terminal", {}, "line");
    G6.registerEdge("topo-quadratic", {}, "quadratic");
    G6.registerEdge("topo-polyline", {}, "polyline");
    G6.registerEdge("topo-cubic", {}, "cubic");
    return;
  }

  const { labelColor, alarmLevel, alarmEffect, ref, ALARMLEVEL: AlarmLevel } = options;

  // 公共方法

  function renderBreathShape(cfg, group) {
    let {
      id,
      width,
      height,
      img,
      label,
      showLabel,
      showHalo,
      style,
      resourceId,
      x,
      y,
      alarmCount,
      performanceValue,
      config,
      maxLevel,
    } = cfg;
    const shape = group
      .get("children")
      .filter((item) => item.get("name") === "edge-shape")[0];
    const alarmCircle = shape.getPoint(0.5);
    width = 20;
    height = 20;
    x = alarmCircle.x;
    y = alarmCircle.y;

    const circleBg = [
      "",
      "#44b2ff",
      "#f2eb40",
      "#f88240",
      "#ac2de9",
      "#f84040",
    ];

    const back1 = group.addShape("circle", {
      zIndex: -3,
      attrs: {
        x,
        y,
        r: (20 * width) / 50,
        fill: circleBg[maxLevel || 1],
        opacity: 0.5,
      },
      // must be assigned in G6 3.3 and later versions. it can be any string you want
      // but should be unique in a custom item type
      name: "back1-shape",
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

        const diff = ratio <= 0.5 ? ratio : 1 - ratio;
        let radius = width;
        // 返回这一帧需要变化的参数集，这里只包含了半径

        let finalR = Math.round(radius * diff * 2 * zoom);
        if (finalR < (20 * width) / 50) {
          finalR = (20 * width) / 50;
        }
        return {
          r: finalR > (50 * width) / 50 ? (50 * width) / 50 : finalR,
          opacity: 0.5,
        };
      },
      {
        repeat: true, // 循环
        duration: 4000,
        easing: "easeCubic",
        delay: delayBase, // 无延迟
      }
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

      let fillColor = 'white';
      if (maxLevel === 2) {
        // 黄色特殊定义 http://192.168.7.24:8585/browse/NMS2-10187?filter=10306
        fillColor = '#5E4A0A';
      }

      group.addShape("text", {
        attrs: {
          x: alarmCircle.x,
          y: alarmCircle.y + 1,
          textAlign: "center",
          textBaseline: "middle",
          text: Number(alarmCount) > 99 ? 99 : alarmCount,
          fill: fillColor,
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

  /**
   * 处理文本可见性
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组
   * @param {object} options.text - 文本对象
   */
  function handleTextVisibilityInAfterDraw(cfg, { group, text }) {
    const mode = ref.graph?.getCurrentMode() || "default";
    let needHideText = false;

    if (text) {
      if (
        cfg.type.includes("polyline") &&
        mode === "editNode" &&
        ref.$refs.rightAttrBox.drawer
      ) {
        // 如果是编辑态且打开了编辑面版，且是折线的话
        text.hide();
        needHideText = true;
      } else {
        text.show();
        needHideText = false;
      }
    }

    return needHideText;
  }

  /**
   * 告警渲染处理
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组，用于添加新图形元素
   * @param {object} options.shape - 边形状对象
   * @param {number} options.alarmCount - 告警数量
   * @param {number} options.maxLevel - 最大告警级别
   * @param {string} options.mode - 当前模式
   */
  function alarmRenderInAfterDraw(cfg, { group, shape, alarmCount, maxLevel, mode }) {
    // 告警动画处理
    const alarmCircle = shape.getPoint(0.5);

    if (alarmCount > 0 && mode === 'default') {
      // alarmLevel = 0 气泡
      if (alarmEffect === 'breathe') {
        renderBreathShape(cfg, group);
      }

      if (maxLevel >= alarmLevel && alarmCount !== null) {
        group.addShape("marker", {
          attrs: {
            x: alarmCircle.x,
            y: alarmCircle.y,
            r: 10,
            fill: AlarmLevel[maxLevel]?.color || "#f00",
            symbol: "circle",
            cursor: cfg.isAggregate ? "default" : "pointer",
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: "edge-alarm-marker-shape",
        });

        let fillColor = 'white';
        if (maxLevel === 2) {
          // 黄色特殊定义 http://192.168.7.24:8585/browse/NMS2-10187?filter=10306
          fillColor = '#5E4A0A';
        }

        group.addShape("text", {
          attrs: {
            x: alarmCircle.x,
            y: alarmCircle.y + 1,
            textAlign: "center",
            textBaseline: "middle",
            text: Number(alarmCount) > 99 ? 99 : alarmCount,
            fill: fillColor,
            fontSize: 12,
            cursor: cfg.isAggregate ? "default" : "pointer",
          },
          // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
          name: "edge-alarm-text-shape",
        });
      }
    }
  }

  /**
   * 处理边颜色
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组
   * @param {object} options.path - 路径对象
   */
  function handleEdgeColorInAfterDraw(cfg, { group, path, mode }) {
    /* 链路颜色逻辑处理
      1 workingState 链路通断
      2 stpStatus 阻塞状态
      3 用户自定义状态
      优先级 为 1 > 2 > 3
    */
    const result = formatEdgeColor(cfg, {
      AlarmLevel,
      alarmFilter: alarmLevel,
      mode,
    });
    path.attrs.stroke = result.stroke;
    // 在编辑折线时某些情况会出现 虚线变实线，在最后输出的地方拦截处理
    if (result.lineDash === 4) {
      path.attrs.lineDash = [4];
    }

    return result;
  }

  /**
   * 计算阻塞点
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.shape - 边形状对象
   * @param {string} options.stpStatus - STP状态
   * @param {number} options.totalLength - 总长度
   */
  function calculateBlockPointInAfterDraw(cfg, { shape, stpStatus, totalLength }) {
    let blockPoint = shape.getPoint(0.2);
    let showBlock = false;
    let showBothBlock = false;
    let pointValue = 0.2;

    if (!ref.isDraging) {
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
        if (pointValue < 0.2) {
          pointValue = 0.2;
        }
      }

      if (stpStatus === "F") {
        blockPoint = shape.getPoint(pointValue);
        showBlock = true;
      } else if (stpStatus === "T") {
        blockPoint = shape.getPoint(1 - pointValue);
        showBlock = true;
      } else if (stpStatus === "B") {
        showBothBlock = true;
      }

      let isHubLink = false;
      if (ref && ref.graph) {
        const source = ref.graph.findById(cfg.source);
        const target = ref.graph.findById(cfg.target);
        if (source || target) {
          isHubLink = source?.getModel().resourceClass === 'hubDevice' || target?.getModel().resourceClass === 'hubDevice';
        }
      }

      //hub 设备不显示阻塞
      if (showBlock && !isHubLink) {
        showBlock = true;
      } else {
        showBlock = false;
      }
    }

    return { blockPoint, showBlock, showBothBlock, pointValue };
  }

  /**
   * 渲染阻塞端口
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组，用于添加新图形元素
   * @param {object} options.shape - 边形状对象
   * @param {boolean} options.showBothBlock - 是否显示双向阻塞
   * @param {number} options.pointValue - 点位置值
   */
  function blockPortsRenderInAfterDraw({ group, shape, showBothBlock, pointValue }) {
    if (showBothBlock) {
      const startPoint = shape.getPoint(pointValue);
      const endPoint = shape.getPoint(1 - pointValue);
      group.addShape("image", {
        attrs: {
          x: startPoint.x - 10,
          y: startPoint.y - 10,
          width: 20,
          height: 20,
          img: "/static/images/topo/blockPort.svg",
        },
        name: "block-port-shape",
      });

      group.addShape("image", {
        attrs: {
          x: endPoint.x - 10,
          y: endPoint.y - 10,
          width: 20,
          height: 20,
          img: "/static/images/topo/blockPort.svg",
        },
        name: "end-block-port-shape",
      });
    }
  }

  /**
   * 处理折线锚点
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组
   * @param {object} options.shape - 边形状对象
   * @param {object} options.style - 样式对象
   * @param {object} options.result - 处理结果对象
   */
  function handlePolylineAnchorsInAfterDraw(cfg, { group, shape, style, result }) {
    // 折线锚点逻辑
    if (cfg.type.includes("polyline")) {
      if (cfg.anchorPos) {
        let wantPos = getPosIndex(cfg.anchorPos, shape);

        const target = shape.getPoint(wantPos / 200);
        group.addShape("circle", {
          attrs: {
            width: 4 + style.lineWidth / 2,
            height: 4 + style.lineWidth / 2,
            fill: result.stroke || "#66bc57",
            x: target.x,
            y: target.y,
            r: 3,
            cursor: "pointer",
            posIndex: wantPos,
          },
          name: "mousemove-anchor",
        });
      }

      if (cfg.controlPoints && !cfg.hideControlPoints) {
        const mode = ref.graph?.getCurrentMode() || "default";
        // 编辑态高亮
        if (mode === "editNode") {
          for (let i = 0; i < cfg.controlPoints.length; i++) {
            group.addShape("circle", {
              attrs: {
                r: 3 + style.lineWidth,
                fill: result.stroke || "#66bc57",
                x: cfg.controlPoints[i].x,
                y: cfg.controlPoints[i].y,
                cursor: "pointer",
                posIndex: cfg.controlPoints[i].posIndex,
                opacity: 1,
              },
              name: `${i}-pointer-anchor`,
            });
          }
        }
      }
    }
  }

  /**
   * 在绘制后渲染阻塞指示器（Block Indicator）
   * 当STP状态为"F"且需要显示阻塞标志时，在端口上显示"B"标识和黄色背景
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组，用于添加新图形元素
   * @param {object} options.shape - 边缘形状对象
   * @param {object} options.portTextRectSize - 端口文本矩形尺寸和位置信息
   * @param {object} options.config - 配置对象，包含字体大小等设置
   * @param {object} options.style - 样式对象，包含文本颜色等样式设置
   * @param {string} options.labelColor - 默认标签颜色
   * @param {object} options.ref - 引用对象，用于格式化文本颜色
   * @param {object} options.portRect - 端口矩形对象，用于调整宽度和位置
   */
  function BlockIndicatorRenderInAfterDraw({
    group, shape, portTextRectSize, config, style,
    labelColor, ref, portRect
  }) {
    let bTextWidth = 0;
    bTextWidth = 12;
    group.addShape("text", {
      zIndex: 99,
      attrs: {
        x: portTextRectSize.x - bTextWidth / 2,
        y: portTextRectSize.y + 9,
        textAlign: "center",
        textBaseline: "middle",
        text: 'B',
        fill: formatTextColor({
          fill: style?.text?.color || labelColor,
          ref,
        }),
        fontFamily: "Microsoft YaHei", //  解决残影
        fontSize: config?.fontSize || 12,
      },
      name: "fromPortName-text-shape-block-b",
    })

    group.addShape("rect", {
      zIndex: 98,
      attrs: {
        width: bTextWidth,
        height: bTextWidth,
        x: portTextRectSize.x - bTextWidth,
        y: portTextRectSize.y + 2,
        fill: '#ffd130',
      },
      name: "fromPortName-text-shape-block-b",
    })
    // 调整端口矩形的宽度以适应B标识
    portRect.attr({
      width: portTextRectSize.width + bTextWidth + 2,
      x: portTextRectSize.x - bTextWidth - 2,
    })
  }

  /**
   * 渲染链路端口标签文本
   * 在链路上显示起始端口和目标端口的名称或缩写
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组，用于添加新图形元素
   * @param {object} options.config - 配置对象
   * @param {object} options.style - 样式对象
   * @param {object} options.result - 处理结果对象，包含颜色等信息
   * @param {object} options.point - 点位置对象
   * @param {string} options.text - 要显示的文本
   * @param {string} options.name - 名称前缀
   */
  function portLabelTextRenderInAfterDraw(cfg, {
    group, config, style,
    result, point, text, name
  }) {
    const portText = group.addShape("text", {
      zIndex: 99,
      attrs: {
        x: point.x + 2,
        y: point.y,
        textAlign: "center",
        textBaseline: "middle",
        text,
        fill: formatTextColor({
          fill: style?.text?.color || labelColor,
          ref,
        }),
        fontFamily: "Microsoft YaHei", //  解决残影
        fontSize: config?.fontSize || 12,
      },
      // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
      name: name + "-text-shape",
    });

    const portTextSize = portText.getBBox();
    const portRect = group.addShape("rect", {
      attrs: {
        width: portTextSize.width + 4,
        height: portTextSize.height + 4,
        x: point.x - portTextSize.width / 2,
        y: point.y - portTextSize.height / 2 - 3,
        fill: EdgeTool.getSubTitleColor(cfg),
        stroke: result.stroke || "#66bc57",
      },
      name: name + "-text-rect",
    });

    return { portRect };
  }

  /**
   * 渲染链路端口标签
   * 在链路上显示起始端口和目标端口的名称或缩写
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组，用于添加新图形元素
   * @param {object} options.shape - 边形状对象
   * @param {object} options.config - 配置对象
   * @param {object} options.style - 样式对象
   * @param {object} options.result - 处理结果对象，包含颜色等信息
   * @param {number} options.totalLength - 边的总长度
   * @param {boolean} options.needHideText - 是否需要隐藏文本
   * @param {string} options.stpStatus - STP状态(F:转发,T:阻塞,B:双向阻塞)
   * @param {boolean} options.showBlock - 是否显示阻塞标记
   */
  function portLabelsRenderInAfterDraw(cfg, {
    group, shape, config, style, result,
    totalLength, needHideText, stpStatus, showBlock
  }) {
    if (cfg?.config?.resourceInfo) {
      const { fromPortName, toPortName, fromPortAbbr, toPortAbbr } =
        config.resourceInfo;

      let pointValue = 0.3;
      if (totalLength <= 200) {
        pointValue = 0.4;
      } else if (totalLength <= 250 && totalLength > 200) {
        pointValue = 0.35;
      } else if (totalLength <= 500 && totalLength > 250) {
        pointValue = 0.3;
      } else {
        pointValue = 0.2;
      }

      const fromPoint = shape.getPoint(pointValue);
      let showPort = config.linkLabelType?.includes("port") || false;

      // from 端链路下标
      if ((fromPortAbbr || fromPortName) && showPort && !needHideText) {
        const {portRect: fromPortRect} = portLabelTextRenderInAfterDraw(cfg, {
          group, config, style, result,
          point: fromPoint,
          text: fromPortAbbr || fromPortName,
          name: 'fromPortName'
        });
        const fromPortTextRectSize = fromPortRect.getBBox();

        if (stpStatus === "F" && showBlock) {
          BlockIndicatorRenderInAfterDraw({
            group, shape, showBlock,
            portTextRectSize: fromPortTextRectSize, config, style,
            labelColor, ref, portRect: fromPortRect
          })
        }
      }

      // to 端链路下标
      if ((toPortAbbr || toPortName) && showPort && !needHideText) {
        const toPoint = shape.getPoint(1 - pointValue);
        const {portRect: toPortRect} = portLabelTextRenderInAfterDraw(cfg, {
          group, config, style, result,
          point: toPoint,
          text: toPortAbbr || toPortName,
          name: 'toPortName'
        });

        const toPortTextRectSize = toPortRect.getBBox();

        if (stpStatus === "T" && showBlock) {
          BlockIndicatorRenderInAfterDraw({
            group, shape, showBlock,
            portTextRectSize: toPortTextRectSize, config, style,
            labelColor, ref, portRect: toPortRect
          })
        }
      }
    }
  }

  /**
   * 处理设备离线状态
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组
   * @param {object} options.path - 路径对象
   * @param {boolean} options.deviceOff - 设备是否离线
   * @param {number} options.alarmCount - 告警数量
   */
  function handleDeviceOffInAfterDraw(cfg, { group, path, deviceOff, alarmCount }) {
    if (deviceOff && (alarmCount === 0 || alarmCount === null || alarmCount === undefined)) {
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
  }

  /**
   * 处理风暴激活状态
   * @param {object} cfg - 边的配置项
   * @param {object} options - 配置选项
   * @param {object} options.group - 图形组
   */
  function handleStormActiveInAfterDraw(cfg, { group }) {
    if (cfg.config?.stormActive) {
      const shape = group.get("children")[0];
      if (shape && shape.getPoint) {
        const start = shape.getPoint(0);
        const end = shape.getPoint(1);
        group.addShape("path", {
          attrs: {
            path: [
              ["M", start.x, start.y],
              ["L", end.x, end.y],
            ],
            stroke: "#e6363e",
            strokeOpacity: 0.2,
            lineWidth: 8,
            lineAppendWidth: 5,
          },
          zIndex: -1,
          name: "storm-node-rect-shape",
        });
      }
    }
  }

  function  handleAddLLdpBtnInAfterDraw(cfg, { group }) {

    const isExist = isLLDPLink(cfg);
    if (isExist) {
      const shape = group.get("children")[0];
      const circleRadius = 10; // 圆圈半径
      const centerPoint = shape.getPoint(0.5);

      if (shape && shape.getPoint) {
        // 绘制绿色圆圈
        group.addShape('circle', {
          attrs: {
            x: centerPoint.x,
            y: centerPoint.y - 1,  // 1px 加号在垂直高度的偏移
            r: circleRadius,
            fill: "#52c41a", // 绿色
            cursor: 'pointer',
            lineWidth: 2,
          },
          name: 'lldp-add-edge-circle-shape',
          draggable: true,
        });

        // 绘制白色加号
        group.addShape('text', {
          attrs: {
            x: centerPoint.x,
            y: centerPoint.y,
            text: '+',
            fontSize: 20,
            textAlign: 'center',
            textBaseline: 'middle',
            fill: "#ffffff", // 白色
            fontWeight: 'bold',
            cursor: 'pointer',
          },
          name: 'lldp-add-edge-plus-shape',
          draggable: true,
        });
      }
    }
  }

  function afterDraw(cfg, group) {
    let {
      config,
      labelCfg,
      showLabel,
      stpStatus,
      workingState,
      alarmCount,
      maxLevel,
      style,
      isComboEdge,
      attrs,
      deviceOff,
    } = cfg;
    if (isComboEdge && attrs && attrs.collapsedEdges) {
      renderComboEdge(cfg, group);
      return;
    }
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];
    const shape = group
      .get("children")
      .filter((item) => item.get("name") === "edge-shape")[0];
    // const length = shape.getTotalLength();
    const mode = ref.graph?.getCurrentMode() || "default";

    // 处理文本可见性
    const needHideText = handleTextVisibilityInAfterDraw(cfg, { group, text });

    // 渲染告警
    alarmRenderInAfterDraw(cfg, { group, shape, alarmCount, maxLevel, mode });

    // 处理边颜色
    const result = handleEdgeColorInAfterDraw(cfg, { group, path, mode });

    // 计算阻塞点位置
    const totalLength = shape.getTotalLength();
    const {
      blockPoint,
      showBlock,
      showBothBlock,
      pointValue
    } = calculateBlockPointInAfterDraw(cfg, { shape, stpStatus, totalLength });

    // 渲染阻塞端口
    blockPortsRenderInAfterDraw({ group, shape, showBothBlock, pointValue });

    // 处理折线锚点
    handlePolylineAnchorsInAfterDraw(cfg, { group, shape, style, result });

    // 渲染端口标签
    portLabelsRenderInAfterDraw(cfg, {
      group, shape, config, style, result,
      totalLength, needHideText, stpStatus, showBlock
    });

    // 处理设备离线状态
    handleDeviceOffInAfterDraw(cfg, { group, path, deviceOff, alarmCount });

    // 处理风暴激活状态
    handleStormActiveInAfterDraw(cfg, { group });

    // 绘制lldp添加按钮
    handleAddLLdpBtnInAfterDraw(cfg, { group });

    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，
    // 因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
    group.sort();
  }

  function terminalAfterDraw(cfg, group) {
    const path = group.getChildren()[0];
    const text = group.getChildren()[1];
    const shape = group.get("children")[0];

    let { config, labelCfg, style } = cfg;

    const middlePoint = shape.getPoint(0.5);

    // group.addShape('circle', {
    //   attrs: {
    //     x: middlePoint.x,
    //     y: middlePoint.y,
    //     r: 10,
    //     fill: '#9A9A9A',
    //     lineWidth: 1
    //   },
    //   // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
    //   name: 'circle-shape',
    // })

    // group.addShape('image', {
    //   attrs: {
    //     x: middlePoint.x - 7,
    //     y: middlePoint.y - 7,
    //     width: 14,
    //     height: 14,
    //     img: '/static/images/topo/linkPlus.svg',
    //   },
    //   name: "block-line-shape"
    // })
    let showPort = config.linkLabelType?.includes("port") || false;
    if (config.linkPort != null && config.linkPort !== "" && showPort) {
      const totalLength = shape.getTotalLength();
      const fromPortName = config.linkPort;

      let pointValue = 0.3;
      if (totalLength <= 300) {
        pointValue = pointValue;
      } else if (totalLength > 300 && totalLength <= 1200) {
        const ratio = Math.round((totalLength - 200) / 100);
        pointValue = pointValue - ratio * 0.01;
      } else {
        const ratio = Math.round((totalLength - 1200) / 500);
        pointValue = 0.15 - ratio * 0.005;
        if (pointValue < 0.05) {
          pointValue = 0.05;
        }
      }

      const fromPoint = shape.getPoint(pointValue);
      const fromPortText = group.addShape("text", {
        zIndex: 99,
        attrs: {
          x: fromPoint.x + 2,
          y: fromPoint.y,
          textAlign: "center",
          textBaseline: "middle",
          text: fromPortName,
          fill: formatTextColor({
            fill: style?.text?.color || labelColor,
            ref,
          }),
          fontSize: config?.fontSize || 12,
        },
        // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
        name: "fromPortName-terminal-text-shape",
      });

      const fromPortTextSize = fromPortText.getBBox();
      const textColor = fromPortText.attr("fill");
      group.addShape("rect", {
        attrs: {
          width: fromPortTextSize.width + 4,
          height: fromPortTextSize.height + 8,
          x: fromPoint.x - fromPortTextSize.width / 2,
          y: fromPoint.y - fromPortTextSize.height / 2 - 5,
          fill: "#F8F8F8",
          stroke: "#9A9A9A",
        },
        name: "fromPortName-terminal-text-rect",
      });
    }

    // toBack 非常重要 @antv/g6-pc/es/behavior/create-edge.js 130 行，因为groupByTypes = false,创建边的时候，需要将边放在最底部
    group.toBack();
    group.sort();
  }

  function setState(name, value, edge) {
    const { style } = edge.getModel();
    const group = edge.getContainer();
    const path = group.find((ele) => ele.get("name") === "edge-shape");

    if (name === "selected") {
      let lineWidth = style.lineWidth ? style.lineWidth : 1;
      path.attr("lineWidth", value ? lineWidth + 3 : lineWidth);
    }
  }

  G6.registerEdge(
    "topo-line",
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
    "line"
  );

  G6.registerEdge(
    "topo-quadratic",
    {
      labelAutoRotate: true,
      afterDraw,
      setState,
      update: undefined,
    },
    "quadratic"
  );

  G6.registerEdge(
    "topo-polyline",
    {
      labelAutoRotate: true,
      afterDraw,
      setState,
      update: undefined,
    },
    "polyline"
  );

  G6.registerEdge(
    "topo-cubic",
    {
      labelAutoRotate: true,
      afterDraw,
      setState,
      update: undefined,
    },
    "cubic"
  );

  // G6.registerEdge('topo-arc', {
  //   labelAutoRotate: true,
  //   afterDraw,
  //   setState,
  //   update: undefined,
  // }, 'arc',);
  G6.registerEdge(
    "topo-line-terminal",
    {
      labelAutoRotate: true,
      afterDraw: terminalAfterDraw,
      setState,
      update: undefined,
    },
    "line"
  );
};
export default TopoEdge;
