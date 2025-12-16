import G6 from "@antv/g6";
import { getObject } from "@/utils/index";
import { nodeLabelOptions } from "../constant";
import {
  formatUptime,
  formatTextColor,
  getImgScale,
  nodeDefaultImg,
  needeUseDefaultNodeImg,
} from "./utils";




const TopoNode = (options, unregister) => {
  const { nodeName = "topo-node" } = options;

  if (unregister) {
    G6.registerNode(nodeName, {}, 'image');
    return;
  }

  const {
    labelColor,
    alarmLevel,
    ref,
    noCursor,
    alarmEffect,
    isShowAlarmCount = true, // 是否显示告警数
  } = options;
  const AlarmLevel = getObject(options.ALARMLEVEL);

  G6.registerNode(
    nodeName,
    {
      // options: {
      //   style: {
      //   },
      //   stateStyles: {
      //   },
      //   // ... 其他状态
      // },
      /**
       * 绘制节点，包含文本
       * @param  {Object} cfg 节点的配置项
       * @param  {G.Group} group 图形分组，节点中图形对象的容器
       * @return {G.Shape} 返回一个绘制的图形作为 keyShape，通过 node.get('keyShape') 可以获取。
       * 关于 keyShape 可参考文档 核心概念-节点/边/Combo-图形 Shape 与 keyShape
       */
      draw(cfg, group) {
        let {
          id, width, height, img, label,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel, originImg, ip
        } = cfg;
        width = width || 50;
        height = height || 50;
        img = img || 'topology_node_default';

        // imgScale 比例相对于节点宽度初始值50
        const imgScale = getImgScale({ width, height });

        // 文本位置, bottom, right
        const { labelPos = "bottom" } = config;
        const mode = ref.graph?.getCurrentMode();


        this.renderHaloCircie(cfg, group);

        const zoomImg = [
          nodeDefaultImg,
          $addVersionOnUrl(`${img.includes('/static') ? img : `ops/api/v1/icon/download/${img}`}`)
        ];
        let whichImg = zoomImg[1];
        let zoom = null;
        if (ref.config) {
          zoom = ref.config.zoom;
          if (needeUseDefaultNodeImg({ zoom, width })) {
            whichImg = zoomImg[0];
          } else {
            whichImg = zoomImg[1];
          }
        }

        // const image = new Image();
        // image.src = whichImg;
        // image.onload = () => {
        //   this.updateImageSize(cfg, group);
        // }

        const keyShape = group.addShape('image', {
          attrs: {
            x: 0.5,
            y: 0.5,
            width: width - 1,
            height: height - 1,
            img: whichImg,
            // img: '/static/404_images/404_cloud.png',
            // img: '/static/404_images/404.png',
            // img: '/static/images/landSpeace.jpg',
            // img: '/static/images/login.svg',
            // img: '/static/images/health_100.svg',
            // img: '/static/images/clod1.png',
            blend: 'luminosity', // 这种混合模式可以创建灰度效果
          },
          name: 'node-image-shape',
          draggable: true,
        });
        // const keyShape = group.addShape('rect', {
        //   attrs: {
        //     width: width - 1,
        //     height: height - 1,
        //     fill: '#333',
        //   },
        //   name: 'node-image-shape',
        //   draggable: true,
        // });


        group.addShape('rect', {
          attrs: {
            x: 0,
            y: 0,
            width,
            height,
          },
          name: 'node-rect-shape',
          draggable: true,
        });

        if (zoom && zoom < 0.1) {
          return keyShape;
        }

        //!频繁改动的需求导致数据类型变化
        if (!config.nodeLabelType) {
          // config.nodeLabelType = [nodeLabelOptions[2].value];
          config.nodeLabelType = ref.config?.nodeLabelType || [''];
        }


        if (config.isVirtualNode) {
          if (config.nodeLabelType.includes(nodeLabelOptions[0].value)) {
            showLabel = true;
          } else {
            showLabel = false;
          }
        } else {
          if (config.nodeLabelType?.length > 0) {
            showLabel = true;
          } else {
            showLabel = false;
          }
        }

        if (config.hasDeleted) {
          showLabel = true;
        }
        if (showLabel) {
          if (config.isVirtualNode || config.hasDeleted) {
            let text = config.customLabel;
            if (config.hasDeleted) {
              text = ip;
            }

            // ? todo alhpa function
            let fill = formatTextColor({fill: style.text?.color || labelColor || '#263238', ref});
            // ? todo alhpa function end

            group.addShape('text', {
              attrs: {
                // ...style,
                x: labelPos === 'right' ? width + 8 : width / 2,
                y: labelPos === 'right' ? height / 2 : Math.round(height + 16),
                // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
                textAlign: labelPos === 'right' ? 'left' : 'center',
                textBaseline: 'middle',
                text,
                fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
                fill,
                // fontFamily: "SimHei", //  解决残影
                fontFamily: "Microsoft YaHei", //  解决残影
              },
              draggable: true,
              zIndex: 999,
              name: 'node-text-shape',
            });

          } else {
            const { label: resourceInfoLabel, customLabel, metaClass, ip, mac } = config?.resourceInfo || {};
            let indexHeight = 0;
            const solidOrderLabel = [];
            const validLabels = [];

            // 先收集所有有效的标签
            nodeLabelOptions.forEach(item => {
              if (config.nodeLabelType.includes(item.value)) {
                solidOrderLabel.push(item.value);

                // 预计算每个标签的文本
                let labelText = '';
                switch (item.value) {
                  case nodeLabelOptions[0].value:
                    labelText = cfg.config.customLabel || customLabel || '';
                    break;
                  case nodeLabelOptions[1].value:
                    labelText = config.resourceInfo?.label || '';
                    break;
                  case nodeLabelOptions[2].value:
                    labelText = ip || '';
                    break;
                  case nodeLabelOptions[3].value:
                    labelText = mac || cfg.mac || '';
                    break;
                }

                if (labelText) {
                  validLabels.push({
                    type: item.value,
                    text: labelText
                  });
                }
              }
            });

            // 计算右侧标签的起始y坐标
            let rightStartY = 0;
            if (labelPos === 'right' && validLabels.length > 0) {
              const fontSize = config.fontSize || 12; // 12px
              const lineHeight = fontSize * 1.2; // 12px * 1.2 = 14.4px
              const totalHeight = (validLabels.length - 1) * lineHeight + fontSize; // (validLabels.length - 1) * 14.4px + 12px
              rightStartY = (height - totalHeight) / 2; // (height - totalHeight) / 2
            }

            // 渲染标签
            for (let i = 0; i < solidOrderLabel.length; i++) {
              const whichLabel = solidOrderLabel[i];

              // 获取标签文本
              switch (whichLabel) {
                case nodeLabelOptions[0].value:
                  label = cfg.config.customLabel || customLabel || "";
                  break;
                case nodeLabelOptions[1].value:
                  label = config.resourceInfo?.label || "";
                  break;
                case nodeLabelOptions[2].value:
                  label = ip || "";
                  break;
                case nodeLabelOptions[3].value:
                  label = mac || cfg.mac || '';
                  break;
              }

              if (!label) continue;

              const fontSize = config.fontSize || 12;
              const lineHeight = fontSize * 1.2;

              // 计算标签在垂直方向上的位置
              let yPos;
              if (labelPos === 'right') {
                // 计算当前标签在有效标签中的索引
                const validIndex = validLabels.findIndex(item => item.type === whichLabel);
                if (validIndex === -1) continue;

                yPos = rightStartY + validIndex * lineHeight + fontSize / 2;
              } else {
                // 底部显示时保持原有逻辑
                indexHeight += lineHeight;
                yPos = Math.round(height + indexHeight - 4);
              }

              // 中文字符
              const regStr = /[\u4e00-\u9fa5]/g;
              let ruleStrLen = regStr.test(label) ? 8 : 15;
              ruleStrLen = Math.round(width * ruleStrLen / 50);

              // ? todo alhpa function
              let fill = formatTextColor({fill: style.text?.color || labelColor || '#263238', ref});
              // ? todo alhpa function end

              group.addShape('text', {
                attrs: {
                  x: labelPos === 'right' ? width + 8 : width / 2,
                  y: yPos,
                  textAlign: labelPos === 'right' ? 'left' : 'center',
                  textBaseline: 'middle',
                  text: label,
                  fontSize: fontSize,
                  fill,
                  stroke: fill,
                  lineWidth: 0,
                  fontFamily: "Microsoft YaHei", //  解决残影
                },
                draggable: true,
                zIndex: 999,
                name: `node-text-shape-${whichLabel}`,
              });
            }
          }
        }
        //
        // if (config.resourceInfo) {
        //   const switchLabel = ref.config.nodeLabelType;
        //   const { customLabel, metaClass, ip } = config.resourceInfo;

        //   switch (switchLabel) {
        //     case "label":
        //       label = label || customLabel;
        //       break;
        //     case "meta":
        //       label = config.resourceInfo.label;
        //       break;
        //     case "ip":
        //       label = ip;
        //       break;
        //     default:
        //       break;
        //   }
        // }

        // if (showLabel) {
        //   const { text } = style;
        //   group.addShape('text', {
        //     attrs: {
        //       // ...style,
        //       x: width / 2,
        //       y: (height + 16) || Math.round(height + width * 16 / 50),
        //       textAlign: 'center',
        //       textBaseline: 'middle',
        //       text: label,
        //       fontSize: 14 || Math.round(width * 14 / 50),
        //       fill: text?.color || labelColor || '#eee',
        //     },
        //     name: 'node-text-shape',
        //   });
        // }

        if (!config.isVirtualNode && config.hasDeleted) {
          // delete icon
          group.addShape('rect', {
            attrs: {
              x: 0,
              y: 0,
              width,
              height,
              radius: 4, // 左上、右上、右下、左下
              fill: "#8AB2FF",
              fillOpacity: 0.2,
            },
            name: 'delete-node-rect-shape',
            draggable: true,
          });

          group.addShape('image', {
            attrs: {
              x: (width - width / 50 * 25) / 2,
              y: (height - width / 50 * 25) / 2,
              width: width / 50 * 25,
              height: width / 50 * 25,
              img: require("@static/images/topo/hasDelete.svg"),
            },
            name: 'delete-node-image-shape',
            draggable: true,
          });
        } else if (config.resourceInfo?.workingState?.toUpperCase() === 'OFFLINE') {
          // offline icon
          group.addShape('rect', {
            attrs: {
              x: 0,
              y: 0,
              width,
              height,
              radius: 4, // 左上、右上、右下、左下
              fill: "#e6363e",
              fillOpacity: 0.2,
            },
            name: 'offline-node-rect-shape',
            draggable: true,
          });

          group.addShape('image', {
            attrs: {
              x: (width - width / 50 * 25) / 2,
              y: (height - width / 50 * 25) / 2,
              width: width / 50 * 25,
              height: width / 50 * 25,
              img: require("@static/images/topo/offline.svg"),
            },
            name: 'offline-node-image-shape',
            draggable: true,
          });

        } else if(config.stormActive) {
          group.addShape('rect', {
            attrs: {
              x: 0,
              y: 0,
              width,
              height,
              radius: 4, // 左上、右上、右下、左下
              fill: "#e6363e",
              fillOpacity: 0.2,
            },
            name: 'storm-node-rect-shape',
            draggable: true,
          });
        }

        // RM图元宽高为 28 * 16，根据配置的图片比例缩放
        const realRMWidth = 28 * imgScale;
        const realRMHeight = 16 * imgScale;

        if (config?.resourceInfo?.isRM) {
          group.addShape('image', {
            attrs: {
              x: -realRMWidth / 2,
              y: 0,
              width: realRMWidth,
              height: realRMHeight,
              img: require("@static/images/topo/RM.svg"),
            },
            name: 'rm-device-node-image-shape',
            draggable: true,
          });
        }

        if (config?.resourceInfo?.isSRM) {
          // SRM图片宽高为 28 * 16，根据配置的图片比例缩放
          const realWidth = 28 * imgScale;
          const realHeight = 16 * imgScale;
          let y = 0;
          // 如果存在RM图元，SRM图元需要下移RM图元的高度
          if (config.resourceInfo.isRM) {
            y += realRMHeight;
          }
          group.addShape('image', {
            attrs: {
              x: -realWidth / 2,
              y,
              width: realWidth,
              height: realHeight,
              img: require("@static/images/topo/SRM.svg"),
            },
            name: 'rm-device-node-srm-image-shape',
            draggable: true,
          });
        }

        // 绘制LLDP添加按钮
        if (['add-device'].includes(cfg.lldpState) && cfg.resourceClass) {
          this.renderLLDPAddButton(cfg, group, width, height);
        }

        return keyShape;
      },

      renderBreathShape(cfg, group) {
        let {
          id, width, height, img, label,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel
        } = cfg;
        width = width || 50;
        height = height || 50;
        x = width / 2;
        y = height / 2;
        const circleBg = ['', '#44b2ff', '#f2eb40', '#f88240', '#ac2de9', '#f84040',];
        // 取宽高里最大值为基准来计算，否则出现极端比利时 circle被挡住
        const maxSize = Math.max(width, height);
        const baseR = 0.4 * maxSize;

        const back1 = group.addShape('circle', {
          zIndex: -3,
          attrs: {
            x,
            y,
            r: baseR,
            fill: circleBg[maxLevel || 1],
            opacity: 0.5,
          },
          // must be assigned in G6 3.3 and later versions. it can be any string you want
          // but should be unique in a custom item type
          name: 'breath-circle-shape',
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
            let radius = maxSize;
            // 返回这一帧需要变化的参数集，这里只包含了半径

            let finalR = Math.round(radius * diff * 2 * zoom);
            if (finalR < baseR) {
              finalR = baseR;
            }
            return {
              r: finalR > maxSize ? maxSize : finalR,
              opacity: 0.5,
            };
          },
          {
            repeat: true, // 循环
            duration: 5000,
            easing: 'easeCubic',
            delay: delayBase, // 无延迟
          },
        );

      },

      renderHaloCircie(cfg, group) {
        let {
          id, width, height, img, label,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel, originImg
        } = cfg;

        const mode = ref.graph?.getCurrentMode();


        if (showHalo && resourceId && mode === 'default') {
          if (alarmCount > 0 || config.resourceInfo?.workingState?.toUpperCase() === "OFFLINE") {
            return;
          }

          const { type, option, name } = config.performance;

          let color = "";
          if (type === 'range') {
            const defaultColors = ['#66bc57', '#f1cc3d', '#ec343e'];
            let colorList = [defaultColors[0], defaultColors[1], defaultColors[2]];
            if (config.performance.reverse) {
              colorList = [defaultColors[2], defaultColors[1], defaultColors[0]]
            }

            if (name === "system.upTime" || name === "database_system.upTime" || name === "middleware_system.upTime") {
              // 能被整除，大概率是个有效的时间戳，需要处理
              if (Number(performanceValue) % 100 === 0) {
                performanceValue = formatUptime(performanceValue);
              }
              if (performanceValue.includes("天")) {
                color = colorList[2];
              } else if (performanceValue.includes("小时")) {
                const splitArr = performanceValue.split("小时");
                const val = Number(splitArr[0]);
                const [min, max] = config.performance.range;
                if (val >= min && val < max) {
                  color = colorList[1];
                } else if (val >= max) {
                  color = colorList[2];
                } else if (val < min) {
                  color = colorList[0];
                }
              } else {
                color = colorList[0];
              }
            } else {
              const val = Number(performanceValue);
              color = colorList[0];
              if (config.performance.range) {
                const [min, max] = config.performance.range;
                if (val >= min && val < max) {
                  color = colorList[1];
                } else if (val >= max) {
                  color = colorList[2];
                }
              }
            }

            if (performanceValue) {
              group.addShape('circle', {
                attrs: {
                  x: width / 2,
                  y: width / 2,
                  r: width / 10 + width * 0.6,
                  fill: color,
                  opacity: 0.8,
                },
                name: 'performance-circle-shape',
              });
            }
          }

          // console.log('ref', ref);

          if (type === 'options') {
            color = option?.color || '#66bc57';
            if (performanceValue === option.value.toString()) {
              group.addShape('circle', {
                attrs: {
                  x: width / 2,
                  y: width / 2,
                  r: width / 10 + width * 0.4,
                  fill: color,
                },
                name: 'performance-circle-shape',
              });
            }
          }

        }

      },

      /**
       * 渲染LLDP添加按钮
       * @param {Object} cfg - 节点配置项
       *   @property {string} id - 节点ID
       *   @property {string} lldpState - LLDP状态
       * @param {G6.Group} group - G6图形分组
       * @param {number} width - 节点宽度
       * @param {number} height - 节点高度
       */
      renderLLDPAddButton(cfg, group, width, height) {
        // 图元右下角绘制绿色圆圈带白色加号
        const circleRadius = 10; // 圆圈半径
        const circleX = width + 5; // 圆圈中心x坐标（图元右侧）
        const circleY = height / 2; // 圆圈中心y坐标（图元底部）

        // 绘制绿色圆圈
        group.addShape('circle', {
          attrs: {
            x: circleX,
            y: circleY - 1,  // 1px 加号在垂直高度的偏移
            r: circleRadius,
            fill: "#52c41a", // 绿色
            cursor: 'pointer',
            lineWidth: 2,
          },
          name: 'lldp-add-node-circle-shape',
          draggable: true,
        });

        // 绘制白色加号
        group.addShape('text', {
          attrs: {
            x: circleX,
            y: circleY,
            text: '+',
            fontSize: 20,
            textAlign: 'center',
            textBaseline: 'middle',
            fill: "#ffffff", // 白色
            fontWeight: 'bold',
            cursor: 'pointer',
          },
          name: 'lldp-add-node-plus-shape',
          draggable: true,
        });
      },

      /**
       * 渲染风暴告警效果
       * @param {Object} cfg - 节点配置项
       *   @property {string} id - 节点ID
       *   @property {number} width - 节点宽度
       *   @property {number} height - 节点高度
       *   @property {string} img - 节点图片
       *   @property {string} label - 节点标签
       *   @property {boolean} showLabel - 是否显示标签
       *   @property {boolean} showHalo - 是否显示光晕
       *   @property {Object} style - 样式配置
       *   @property {string} resourceId - 资源ID
       *   @property {number} x - x坐标
       *   @property {number} y - y坐标
       *   @property {number} alarmCount - 告警数量
       *   @property {number} performanceValue - 性能值
       *   @property {Object} config - 配置项
       *   @property {number} maxLevel - 最大级别
       *   @property {number} stormAlarmCount - 风暴告警数量
       *   @property {number} detectorSum - 检测器总数
       *   @property {boolean} stormConnector - 是否显示风暴连接器
       * @param {G6.Group} group - G6图形分组
       */
      renderStormAlarm(cfg, group) {
        // 解构配置项
        let {
          id, width, height, img, label,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel, stormAlarmCount, detectorSum, stormConnector
        } = cfg;

        // 设置节点高度与宽度相同，确保是圆形
        height = width;
        // 计算圆心坐标
        const circleX = width / 2;
        const circleY = circleX;
        // 圆环宽度
        const lineWidth = 6;
        // 计算外圆半径
        const r = width / 2 + lineWidth + 2;

        // 1. 绘制底圆（背景）
        // 创建一个半透明的背景圆，作为进度条的底层
        const backgroundCircle = group.addShape('circle', {
          attrs: {
              x: circleX,
              y: circleY,
              r,
              fill: 'transparent',
              stroke: '#d9d9d9',
              lineWidth,
          },
          name: 'back-circle',
          draggable: true,
        });

        // 2. 绘制进度圆环
        // 计算圆周长
        const circumference = 2 * Math.PI * r;
        // 使用实际的风暴告警比例
        const progressPercent = stormAlarmCount / detectorSum;
        // 计算进度条长度和间隔
        // dashValue: 实线部分长度（进度条）
        // gapValue: 间隔部分长度
        const dashValue = progressPercent * circumference;
        const gapValue = circumference - dashValue;
        const progressCircle = group.addShape('circle', {
          attrs: {
              x: circleX,
              y: circleY,
              r,
              fill: 'transparent',
              stroke: '#F84040',
              lineWidth,
              lineDash: [dashValue, gapValue], // 初始化为0进度
          },
          name: 'progress-circle',
          draggable: true,
        });
        const degrees = -90;
        const radians = degrees * Math.PI / 180;
        // 将进度条旋转-90度，使其从12点方向开始
        progressCircle.rotateAtStart(radians);

        // 将背景元素移到最底层
        const backOrders = [progressCircle, backgroundCircle];
        backOrders.forEach((item) => {
          item.toBack();
        });

        // 如果没有连接器或者所有检测器都触发了告警，则显示闪电图标
        if (!stormConnector || stormAlarmCount === detectorSum) {
          // 计算图标位置和大小，使其居中显示
          const iconSize = width / 50 * 25; // 图标大小是节点宽度的50%
          const iconX = (width - iconSize) / 2;
          const iconY = (height - iconSize) / 2;

          // 添加闪电图标
          group.addShape('image', {
            attrs: {
              x: iconX,
              y: iconY,
              width: iconSize,
              height: iconSize,
              img: require("@static/images/topo/lighting.svg"),
            },
            name: 'node-storm-alarm-connector-rect',
            draggable: true,
          });
        }

      },

      /**
       * 绘制后的附加操作，默认没有任何操作
       * @param  {Object} cfg 节点的配置项
       * @param  {G.Group} group 图形分组，节点中图形对象的容器
       */
      afterDraw(cfg, group) {
        let {
          id, width, height, img, label,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel
        } = cfg;

        const mode = ref.graph?.getCurrentMode();
        // imgScale 比例相对于节点宽度初始值50
        const imgScale = getImgScale({ width, height });

        // alarmCount = 100;
        // alarmLevel = 2;
        if (
          alarmCount > 0 &&
          !config.hasDeleted &&
          mode === 'default' &&
          config.resourceInfo?.workingState?.toUpperCase() !== 'OFFLINE'
        ) {
          if (alarmEffect === 'breathe') {
            // alarmLevel > 0 动画闪烁
            this.renderBreathShape(cfg, group);
          } else if (isShowAlarmCount) {
            // alarmLevel = 0 气泡

            if (!width) {
              width = 50;
            }

            let cursor = (ref.mode === 'widget' || noCursor) ? 'default' : 'pointer'

            if (options.alarmNumCursor) {
              cursor = options.alarmNumCursor
            }

            // 默认宽度是50，默认半径为1/5是10，然后按照比例缩放
            let r = 10 * imgScale;

            if (Number(alarmCount) > 99) {
              // 大于99，半径为1/4，50*1/4=12.5
              r = 12.5 * imgScale;
            }

            group.addShape('marker', {
              attrs: {
                x: width,
                y: 0,
                r,
                fill: AlarmLevel[maxLevel]?.color || "#f00",
                symbol: 'circle',
                cursor,
              },
              // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
              name: 'alarm-marker-shape',
            });

            let fillColor = 'white';
            if (maxLevel === 2) {
              // 黄色特殊定义 http://192.168.7.24:8585/browse/NMS2-10187?filter=10306
              fillColor = '#5E4A0A';
            }

            const fontSize = Math.round(12 * imgScale);
            // r - fontSize而不是r - fontSize / 2，是因为marker的y是0为圆心

            group.addShape('text', {
              attrs: {
                x: width,
                y: 0,
                textAlign: 'center',
                textBaseline: 'middle',
                text: Number(alarmCount) > 99 ? '99+' : alarmCount,
                fill: fillColor,
                fontSize,
                cursor,
              },
              // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
              name: 'alarm-text-shape',
            });
          }
        }

        // this.afterUpdate(cfg, group);
        if (cfg.stormAlarmCount > 0 && cfg.detectorSum > 0) {
          this.renderStormAlarm(cfg, group);
        }
      },
      /**
       * 更新节点，包含文本
       * @override
       * @param  {Object} cfg 节点的配置项
       * @param  {Node} node 节点
       */
      // https://github.com/antvis/G6/issues/2082 百度搜索少见的有用
      update: undefined,
      /**
       * 更新节点后的操作，一般同 afterDraw 配合使用
       * @override
       * @param  {Object} cfg 节点的配置项
       * @param  {Node} node 节点
       */
      afterUpdate(cfg, group) {
      },
      /**
       * 响应节点的状态变化。
       * 在需要使用动画来响应状态变化时需要被复写，其他样式的响应参见下文提及的 [配置状态样式] 文档
       * @param  {String} name 状态名称
       * @param  {Object} value 状态值
       * @param  {Node} node 节点
       */
      // setState(name, value, node) {
      // },
      /**
       * 获取锚点（相关边的连入点）
       * @param  {Object} cfg 节点的配置项
       * @return {Array|null} 锚点（相关边的连入点）的数组,如果为 null，则没有控制点
       */
      // getAnchorPoints(cfg) { },
      // updateImageSize(cfg, group) {
      //   const keyShape = group.find(item => item.get('name') == 'node-image-shape');
      //   console.log("🚀 ~ updateImageSize ~ keyShape:", keyShape)
      // }
    },
    // 继承内置节点类型的名字，例如基类 'single-node'，或 'circle', 'rect' 等
    // 当不指定该参数则代表不继承任何内置节点类型
    'image',
  );
}

export default TopoNode;
