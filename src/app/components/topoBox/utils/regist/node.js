import G6 from "@antv/g6";
import { nodeLabelOptions, TOPO_NODE } from "../constant";
import store from "@/store/index";
import { formatTextColor } from "@/app/monitor/topology/g6Assets/utils";


export default function registryNode(options = {}, unregister) {
  if (unregister) {
    G6.registerNode(TOPO_NODE, {}, "image");
    return;
  }

  const labelColor = options.labelColor
    ? options.labelColor
    : store.getters.theme === "dark"
      ? "#ffffff"
      : "#262626";

  G6.registerNode(
    TOPO_NODE,
    {
      /**
       * 绘制节点，包含文本
       * @param  {Object} cfg 节点的配置项
       * @param  {G.Group} group 图形分组，节点中图形对象的容器
       * @return {G.Shape} 返回一个绘制的图形作为 keyShape，通过 node.get('keyShape') 可以获取。
       * 关于 keyShape 可参考文档 核心概念-节点/边/Combo-图形 Shape 与 keyShape
       */
      draw(cfg, group) {
        let {
          width,
          height,
          img,
          label,
          showLabel,
          style,
          config = {},
          ip,
          portList,
        } = cfg;
        width = width || 50;
        height = height || 50;
        img = img || "topology_node_default";

        group.addShape("image", {
          attrs: {
            x: 0.5,
            y: 0.5,
            width: width - 1,
            height: height - 1,
            img: "ops/api/v1/icon/download/" + img,
          },
          name: "node-image-shape",
          draggable: true,
        });

        const keyShape = group.addShape("rect", {
          attrs: {
            width,
            height,
          },
          name: "node-rect-shape",
          draggable: true,
        });

        //!频繁改动的需求导致数据类型变化
        if (!config.nodeLabelType) {
          config.nodeLabelType = [nodeLabelOptions[2].value];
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
            ruleStrLen = Math.round((width * ruleStrLen) / 50);
            let text = label.length > 10 ? label.substr(0, ruleStrLen) : label;
            if (config.hasDeleted) {
              text = ip;
            }

            group.addShape("text", {
              attrs: {
                x: width / 2,
                y: Math.round(height + 16),
                textAlign: "center",
                textBaseline: "middle",
                text,
                fontSize:
                  config.fontSize || 12 || Math.round((width * 12) / 50),
                fill: style.text?.color || labelColor || "#263238",
              },
              draggable: true,
              zIndex: 999,
              name: "node-text-shape",
            });
          } else {
            const {
              label: resourceInfoLabel,
              customLabel,
              metaClass,
              ip,
              mac,
            } = config?.resourceInfo || {};
            let indexHeight = 0;
            for (let i = 0; i < config.nodeLabelType.length; i++) {
              if (label) {
                indexHeight += (16 * (config.fontSize || 12)) / 16;
              }

              // 中文字符
              const regStr = /[\u4e00-\u9fa5]/g;
              let ruleStrLen = regStr.test(label) ? 8 : 15;
              ruleStrLen = Math.round((width * ruleStrLen) / 50);

              let fill = formatTextColor({fill:style.text?.color || labelColor || "#263238" , ref: options.G6UtilIns })
              group.addShape("text", {
                attrs: {
                  // ...style,
                  x: width / 2,
                  y: Math.round(height + indexHeight - 8),
                  // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
                  textAlign: "center",
                  textBaseline: "middle",
                  // text: label.length > 10 ? (label.substr(0, ruleStrLen)) : label,
                  text: label,
                  fontSize:
                    config.fontSize || 12 || Math.round((width * 12) / 50),
                  fill,
                },
                draggable: true,
                zIndex: 999,
                name: `node-text-shape-${config.nodeLabelType[i]}`,
              });
            }
          }
        }

        if (!config.isVirtualNode && config.hasDeleted) {
          // delete icon
          group.addShape("rect", {
            attrs: {
              x: 0,
              y: 0,
              width,
              height,
              radius: 4, // 左上、右上、右下、左下
              fill: "#8AB2FF",
              fillOpacity: 0.2,
            },
            name: "delete-node-rect-shape",
            draggable: true,
          });

          group.addShape("image", {
            attrs: {
              x: (width - (width / 50) * 40) / 2,
              y: (height - (width / 50) * 40) / 2,
              width: (width / 50) * 40,
              height: (width / 50) * 40,
              img: "/static/images/topo/hasDelete.svg",
            },
            name: "delete-node-image-shape",
            draggable: true,
          });
        } else if (
          config.resourceInfo?.workingState?.toUpperCase() === "OFFLINE"
        ) {
          // offline icon
          group.addShape("rect", {
            attrs: {
              x: 0,
              y: 0,
              width,
              height,
              radius: 4, // 左上、右上、右下、左下
              fill: "#e6363e",
              fillOpacity: 0.2,
            },
            name: "offline-node-rect-shape",
            draggable: true,
          });

          group.addShape("image", {
            attrs: {
              x: (width - (width / 50) * 40) / 2,
              y: (height - (width / 50) * 40) / 2,
              width: (width / 50) * 40,
              height: (width / 50) * 40,
              img: "/static/images/topo/offline.svg",
            },
            name: "offline-node-image-shape",
            draggable: true,
          });
        }

        if (config?.resourceInfo?.isRM) {
          const realWidth = width / 50 * 28;
          const realHeight = height / 50 * 16;
          group.addShape('image', {
            attrs: {
              x: -realWidth / 2,
              y: 0,
              width: realWidth,
              height: realHeight,
              img: '/static/images/topo/RM.svg',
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
              x: -realWidth / 2,
              y,
              width: realWidth,
              height: realHeight,
              img: '/static/images/topo/SRM.svg',
            },
            name: 'rm-device-node-srm-image-shape',
            draggable: true,
          });
        }

        if (portList) {
          group.addShape('marker', {
            attrs: {
              x: width,
              y: 0,
              r: portList.length > 99 ? width / 4 : width / 5,
              fill: "#3DB25E",
              symbol: 'circle',
            },
            // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
            name: 'alarm-marker-shape',
          });

          group.addShape('text', {
            attrs: {
              x: width,
              y: Math.round(width * 1 / 50),
              textAlign: 'center',
              textBaseline: 'middle',
              text: portList.length > 99 ? 99 : portList.length,
              fill: 'white',
              fontSize: Math.round(width * 12 / 50),
            },
            // 在 G6 3.3 及之后的版本中，必须指定 name，可以是任意字符串，但需要在同一个自定义元素类型中保持唯一性
            name: 'alarm-text-shape',
          });
        }

        return keyShape;
      },
    },
    // 继承内置节点类型的名字，例如基类 'single-node'，或 'circle', 'rect' 等
    // 当不指定该参数则代表不继承任何内置节点类型
    "image"
  );
}
