
import G6 from "@antv/g6";
import { nodeLabelOptions } from "../constant";

const TopoNode = (options, unregister) => {
  if (unregister) {
    G6.registerNode('topo-node-card', {}, 'image');
    return;
  }

  const { labelColor, alarmLevel, theme, ref, ALARMLEVEL: AlarmLevel } = options;
  G6.registerNode(
    'topo-node-card',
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
        let { id, width, height, img, label,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel, ip } = cfg;
        width = width || 50;
        height = height || 50;
        img = img || 'topology_node_default';

        // alarmCount = 8;
        // maxLevel = 1;

        let color = '';
        color = this.renderHaloRect(cfg, group);

        if (alarmCount > 0) {
          color = AlarmLevel[maxLevel]?.color;
        }

        let textTotalHeight = config?.nodeLabelType?.length * height / 3 || height / 3;
        if (config.isVirtualNode) {
          textTotalHeight = config?.nodeLabelType.includes(nodeLabelOptions[0].value) ? height / 3 : 0;
        }


        group.addShape('rect', {
          attrs: {
            width: width + width,
            height: Math.round(height + height / 6) + textTotalHeight,
            stroke: color,
            lineWidth: 2,
            radius: 4, // 左上、右上、右下、左下
            fill: theme === "dark" ? "#fff" : "#fff",
            fillOpacity: 1,
          },
          name: 'card-node-rect-bg-shape',
          draggable: true,
        });

        const mode = ref.graph.getCurrentMode();

        group.addShape('rect', {
          attrs: {
            width: width + width,
            height: Math.round(height + height / 6) + textTotalHeight,
            stroke: color,
            lineWidth: 2,
            radius: 4, // 左上、右上、右下、左下
            // fill: theme === "dark" ? "#fff" : "#fff",
            fillOpacity: 1,
          },
          // zIndex: 999,
          name: 'card-node-rect-key-shape',
          draggable: true,
        });

        // label text render
        //!频繁改动的需求导致数据类型变化
        if (!config.nodeLabelType) {
          config.nodeLabelType = [nodeLabelOptions[2].value]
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
            // 中文字符
            const regStr = /[\u4e00-\u9fa5]/g;
            let ruleStrLen = regStr.test(label) ? 8 : 15;
            // ruleStrLen = Math.round(width * ruleStrLen / 50);
            let text = config.customLabel?.length > 10 ? (config.customLabel?.substr(0, ruleStrLen)) : config.customLabel;
            if (config.hasDeleted) {
              text = ip;
            }

            group.addShape('text', {
              attrs: {
                // ...style,
                x: (width + width + 2) / 2,
                y: Math.round(height + height / 2 - height / 8),
                // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
                textAlign: 'center',
                textBaseline: 'middle',
                text,
                fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
                fill: style.text?.color || labelColor || '#eee',
              },
              draggable: true,
              zIndex: 999,
              name: 'card-node-text-shape',
            });

          } else {

            const { label: resourceInfoLabel, customLabel, metaClass, ip, mac } = config?.resourceInfo || {};
            let indexHeight = 0;
            for (let i = 0; i < config.nodeLabelType.length; i++) {
              const whichLabel = config.nodeLabelType[i];

              switch (whichLabel) {
                case nodeLabelOptions[0].value:
                  label = cfg.config.customLabel || customLabel || "";
                  break;
                case nodeLabelOptions[1].value:
                  // resourceName
                  label = config.resourceInfo?.label || "";
                  break;
                case nodeLabelOptions[2].value:
                  // ip
                  label = ip || "";
                  break;
                case nodeLabelOptions[3].value:
                  // mac
                  label = mac || cfg.mac || '';
                  break;
              }

              if (label) {
                indexHeight += height / 4 + (config.fontSize || 12) / 3;
              }

              // 中文字符
              const regStr = /[\u4e00-\u9fa5]/g;
              let ruleStrLen = regStr.test(label) ? 8 : 15;
              // ruleStrLen = Math.round(width * ruleStrLen / 50);

              const textShape = group.addShape('text', {
                attrs: {
                  // ...style,
                  x: (width + width + 2) / 2,
                  y: Math.round(height + height * 2 / 50 + indexHeight),
                  // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
                  textAlign: 'center',
                  textBaseline: 'middle',
                  text: label.length > ruleStrLen ? (label.substr(0, ruleStrLen - 3)) + '...' : label,
                  fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
                  fill: style.text?.color || labelColor || '#fff',
                },
                draggable: true,
                zIndex: 999,
                name: `card-node-text-shape-${i}`,
              });

              if (textShape.getBBox().width > (width * 2)) {
                textShape.attr('text', label.substr(0, ruleStrLen - 4) + '...');
              }

            }
          }
        }
        // end label text render

        if (alarmCount > 0 &&
          !config.hasDeleted &&
          mode === 'default' &&
          config.resourceInfo?.workingState?.toUpperCase() !== 'OFFLINE'
        ) {

          if (alarmLevel) {
            if (maxLevel && maxLevel >= alarmLevel) {
              this.renderBreathShape(cfg, group);
            }
          } else {
            group.addShape('marker', {
              attrs: {
                x: width * 2,
                y: 0,
                r: width / 5,
                fill: AlarmLevel[maxLevel]?.color || "#f00",
                symbol: 'circle',
              },
              // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
              name: 'card-alarm-marker-shape',
            });

            group.addShape('text', {
              attrs: {
                x: width * 2,
                y: 0 + Math.round(width * 1 / 50),
                textAlign: 'center',
                textBaseline: 'middle',
                text: Number(alarmCount) > 99 ? 99 : alarmCount,
                fill: 'white',
                fontSize: Math.round(width * 12 / 50),
              },
              // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
              name: 'card-alarm-text-shape',
            });
          }

        }

        group.addShape('rect', {
          attrs: {
            x: 1,
            y: Math.round(height + height / 6),
            width: width + width - 2,
            height: textTotalHeight,
            fill: color,
            radius: [0, 0, 4, 4],
          },
          name: 'card-node-text-rect-shape',
          draggable: true,
        });

        const keyShape = group.addShape('image', {
          attrs: {
            x: 0.5 + width / 2,
            y: 0.5 + height / 12,
            width: width - 1,
            height: height - 1,
            img: $getUrlByCode(img),
          },
          name: 'card-node-image-shape',
          draggable: true,
        });


        if (!config.isVirtualNode && config.hasDeleted) {
          // delete icon
          group.addShape('rect', {
            attrs: {
              x: 0,
              y: 0,
              width: width + width,
              height: height + height / 2,
              radius: 4, // 左上、右上、右下、左下
              fill: "#8AB2FF",
              fillOpacity: 0.2,
            },
            name: 'card-delete-node-rect-shape',
            draggable: true,
          });

          group.addShape('image', {
            attrs: {
              x: (width + width - 40 * width / 50) / 2,
              y: height / 4,
              width: 40 * width / 50,
              height: 40 * height / 50,
              img: require("@static/images/topo/hasDelete.svg"),
            },
            name: 'card-delete-node-image-shape',
            draggable: true,
          });
        } else if (config.resourceInfo?.workingState?.toUpperCase() === 'OFFLINE') {
          // offline icon
          group.addShape('rect', {
            attrs: {
              x: 0,
              y: 0,
              width: width + width,
              height: height + height / 2,
              radius: 4, // 左上、右上、右下、左下
              fill: "#e6363e",
              fillOpacity: 0.2,
            },
            name: 'card-offline-node-rect-shape',
            draggable: true,
          });

          group.addShape('image', {
            attrs: {
              x: (width + width - 40 * width / 50) / 2,
              y: height / 4,
              width: 40 * width / 50,
              height: 40 * height / 50,
              img: require("@static/images/topo/offline.svg"),
            },
            name: 'card-offline-node-image-shape',
            draggable: true,
          });

        }

        if (config?.resourceInfo?.isRM) {
          group.addShape('image', {
            attrs: {
              x: 1, // if want to center use (- width / 5)
              y: 1,
              width: width / 50 * 28,
              height: height / 50 * 16,
              img: require("@static/images/topo/RM.svg"),
            },
            name: 'rm-device-node-image-shape',
            draggable: true,
          });
        }

        if (config?.resourceInfo?.isSRM) {
          const realWidth = width / 50 * 28;
          const realHeight = height / 50 * 16;
          let y = 0;
          if (config.resourceInfo.isRM) {
            y += height / 50 * 16;
          }
          group.addShape('image', {
            attrs: {
              x: 1,
              y: 1,
              width: realWidth,
              height: realHeight,
              img: '/static/images/topo/SRM.svg',
            },
            name: 'rm-device-node-srm-image-shape',
            draggable: true,
          });
        }


        group.sort();
        return keyShape;
      },

      renderBreathShape(cfg, group) {
        let { id, width, height, img, label,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel } = cfg;
        width = width || 50;
        height = height || 50;

        x = (width + width) / 2;
        y = height / 2 + height / 10;
        const circleBg = ['', '#44b2ff', '#f2eb40', '#f88240', '#ac2de9', '#f84040',];

        const back1 = group.addShape('circle', {
          attrs: {
            x,
            y,
            r: 20 * width / 50,
            fill: circleBg[maxLevel || 1],
            opacity: 0.5,
          },
          // must be assigned in G6 3.3 and later versions. it can be any string you want
          // but should be unique in a custom item type
          name: 'card-breath-circle-shape',
        });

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
            duration: 5000,
            easing: 'easeCubic',
            delay: delayBase, // 无延迟
          },
        );

      },

      renderHaloRect(cfg, group) {
        let { id, width, height, img, label,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel } = cfg;

        let color = "#66bc57";

        if (showHalo && resourceId) {
          if (alarmCount > 0 || config.resourceInfo?.workingState?.toUpperCase() === "OFFLINE") {
            return color;
          }
          const defaultColors = ['#66bc57', '#f1cc3d', '#ec343e'];
          let colorList = [defaultColors[0], defaultColors[1], defaultColors[2]];
          if (config.performance.reverse) {
            colorList = [defaultColors[2], defaultColors[1], defaultColors[0]]
          }

          const { type, option, name } = config.performance;

          if (name === "system.upTime" || name === "database_system.upTime" || name === "middleware_system.upTime") {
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
            if (config.performance.range) {
              const [min, max] = config.performance.range;
              if (val > min && val < max) {
                color = colorList[1];
              } else if (val >= max) {
                color = colorList[2];
              }
            }
          }

          if (performanceValue) {
            // group.addShape('circle', {
            //   attrs: {
            //     x: width / 2 + width / 2,
            //     y: height / 2 + height / 12,
            //     r: width / 10 + width * 0.4,
            //     fill: color,
            //   },
            //   name: 'card-circle-shape',
            // });
          }
        }
        return color;
      },

      /**
       * 绘制后的附加操作，默认没有任何操作
       * @param  {Object} cfg 节点的配置项
       * @param  {G.Group} group 图形分组，节点中图形对象的容器
       */
      // afterDraw(cfg, group) {

      // },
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
      // afterUpdate(cfg, node) { },
      /**
       * 响应节点的状态变化。
       * 在需要使用动画来响应状态变化时需要被复写，其他样式的响应参见下文提及的 [配置状态样式] 文档
       * @param  {String} name 状态名称
       * @param  {Object} value 状态值
       * @param  {Node} node 节点
       */
      // setState(name, value, node) {
      // console.log("🚀 ~ setState ~ name, value, node:", name, value, node)
      // },
      /**
       * 获取锚点（相关边的连入点）
       * @param  {Object} cfg 节点的配置项
       * @return {Array|null} 锚点（相关边的连入点）的数组,如果为 null，则没有控制点
       */
      // getAnchorPoints(cfg) { },
    },
    // 继承内置节点类型的名字，例如基类 'single-node'，或 'circle', 'rect' 等
    // 当不指定该参数则代表不继承任何内置节点类型
    'image',
  );
}

export default TopoNode;
