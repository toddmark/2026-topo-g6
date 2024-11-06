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
          id, width, height,
          style, resourceId, metaClass, x, y,
          config,  datas
        } = cfg;
        width = width || 80;
        height = height || 80;

        const mode = ref.graph?.getCurrentMode();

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

        if(datas && datas.length > 0) {
          const d = datas[0]
          let indexHeight = 0;
          if(d.ip != null && d.ip !== '') {
            indexHeight += 20;
            group.addShape('text', {
              attrs: {
                // ...style,
                x: width / 2,
                y: Math.round(height + indexHeight - 8),
                // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
                textAlign: 'center',
                textBaseline: 'middle',
                text: d.ip,
                fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
                fill: style.text?.color || labelColor || '#263238',
              },
              draggable: true,
              zIndex: 999,
              name: 'lldp-text-shape',
            });
          }
          if(d.mac != null && d.mac !== '') {
            indexHeight += 20;
            group.addShape('text', {
              attrs: {
                // ...style,
                x: width / 2,
                y: Math.round(height + indexHeight - 8),
                // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
                textAlign: 'center',
                textBaseline: 'middle',
                text: d.mac,
                fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
                fill: style.text?.color || labelColor || '#263238',
              },
              draggable: true,
              zIndex: 999,
              name: 'lldp-text-shape',
            });
          }
          if(d.sysName != null && d.sysName !== '') {
            indexHeight += 20;
            group.addShape('text', {
              attrs: {
                // ...style,
                x: width / 2,
                y: Math.round(height + indexHeight - 8),
                // y: Math.round(height + height / 10 + height * 10 / 50 + height / 16),
                textAlign: 'center',
                textBaseline: 'middle',
                text: d.sysName,
                fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
                fill: style.text?.color || labelColor || '#263238',
              },
              draggable: true,
              zIndex: 999,
              name: 'lldp-text-shape',
            });
          }
        }

        return keyShape;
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
