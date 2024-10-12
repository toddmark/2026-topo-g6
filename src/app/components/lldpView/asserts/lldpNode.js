import G6 from "@antv/g6";
import { nodeLabelOptions } from "../config/constant";



const lldpNode = (options, unregister) => {

  if (unregister) {
    G6.registerNode('lldp-node', {}, 'image');
    return;
  }

  const { labelColor, alarmLevel, ref, ALARMLEVEL: AlarmLevel } = options;

  G6.registerNode(
    'lldp-node',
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
          id, width, height, sysName,
          showLabel, showHalo, style, resourceId, metaClass, x, y,
          config, ip,
          mac
        } = cfg;
        width = width || 80;
        height = height || 80;

        const mode = ref.graph?.getCurrentMode();


        this.renderHaloCircie(cfg, group);

        // const zoomImg = [
        //   '/static/images/topo/lldp-default-node.svg',
        //   `${img.includes('/static') ? img : `ops/api/v1/icon/download/${img}`} `
        // ];
        let whichImg = '/static/images/topo/lldp-default-node.svg';
        if(resourceId && metaClass) { // 有resourceId，则取metaClass对应的图片
          const metaClassIcon = ref.__getMetaIcon(metaClass)
          if(metaClassIcon) {
            whichImg = `ops/api/v1/icon/download/${metaClassIcon}`
          }
        }

        const keyShape = group.addShape('image', {
          attrs: {
            x: 0.5,
            y: 0.5,
            width: width - 1,
            height: height - 1,
            img: whichImg,
          },
          name: 'node-image-shape',
          draggable: true,
        });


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

        let zoom = null;
        if (ref.config) {
          zoom = ref.config.zoom;
        }
        if (zoom && zoom < 0.1) {
          return keyShape;
        }

        let indexHeight = 0;
        if(ip != null && ip !== '') {
          indexHeight += 20;
          group.addShape('text', {
            attrs: {
              // ...style,
              x: width / 2,
              y: Math.round(height + indexHeight - 8),
              // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
              textAlign: 'center',
              textBaseline: 'middle',
              text: ip,
              fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
              fill: style.text?.color || labelColor || '#263238',
            },
            draggable: true,
            zIndex: 999,
            name: 'lldp-text-shape',
          });
        }
        if(mac != null && mac !== '') {
          indexHeight += 20;
          group.addShape('text', {
            attrs: {
              // ...style,
              x: width / 2,
              y: Math.round(height + indexHeight - 8),
              // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
              textAlign: 'center',
              textBaseline: 'middle',
              text: mac,
              fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
              fill: style.text?.color || labelColor || '#263238',
            },
            draggable: true,
            zIndex: 999,
            name: 'lldp-text-shape',
          });
        }
        if(sysName != null && sysName !== '') {
          indexHeight += 20;
          group.addShape('text', {
            attrs: {
              // ...style,
              x: width / 2,
              y: Math.round(height + indexHeight - 8),
              // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
              textAlign: 'center',
              textBaseline: 'middle',
              text: sysName,
              fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
              fill: style.text?.color || labelColor || '#263238',
            },
            draggable: true,
            zIndex: 999,
            name: 'lldp-text-shape',
          });
        }

        return keyShape;
      },

      renderBreathShape(cfg, group) {
        let {
          id, width, height, img, sysName,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel
        } = cfg;
        width = width || 50;
        height = height || 50;
        x = width / 2;
        y = height / 2;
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

      renderHaloCircie(cfg, group) {
        let {
          id, width, height, img, sysName,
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
       * 绘制后的附加操作，默认没有任何操作
       * @param  {Object} cfg 节点的配置项
       * @param  {G.Group} group 图形分组，节点中图形对象的容器
       */
      afterDraw(cfg, group) {
        let {
          id, width, height, img, sysName,
          showLabel, showHalo, style, resourceId, x, y,
          alarmCount, performanceValue, config, maxLevel
        } = cfg;

        const mode = ref.graph?.getCurrentMode();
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

export default lldpNode;
