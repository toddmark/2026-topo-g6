import G6 from "@antv/g6";
import { nodeLabelOptions } from "../constant";
import { formatUptime } from "./utils";




const TopoNodeTerminal = (options, unregister) => {

  if (unregister) {
    G6.registerNode('topo-node-terminal', {}, 'image');
    return;
  }

  const { labelColor, ref } = options;

  G6.registerNode(
    'topo-node-terminal',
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
          id, width, height, img, label,
          style, x, y, config
        } = cfg;
        width = width || 50;
        height = height || 50;
        img = img || require("@static/images/topo/terminal-location-node.svg");
        const keyShape = group.addShape('image', {
          attrs: {
            x: 0,
            y: 0,
            width: width - 1,
            height: height - 1,
            img: img,
          },
          name: 'node-terminal-image-shape',
          draggable: true,
        });

        group.addShape('rect', {
          attrs: {
            x: 0,
            y: 0,
            width,
            height,
          },
          name: 'node-terminal-rect-shape',
          draggable: true,
        });

        let zoom = null;
        if (ref.config) {
          zoom = ref.config.zoom;
        }
        if (zoom && zoom < 0.1) {
          return keyShape;
        }

        group.addShape('text', {
          attrs: {
            x: width / 2,
            y: Math.round(height + 12),
            textAlign: 'center',
            textBaseline: 'middle',
            text: label,
            fontSize: config.fontSize || 12 || Math.round(width * 12 / 50),
            fill: style.text?.color || labelColor || '#263238',
          },
          draggable: true,
          zIndex: 999,
          name: `node-terminal-text-shape`,
        });

        return keyShape;
      },

      /**
       * 绘制后的附加操作，默认没有任何操作
       * @param  {Object} cfg 节点的配置项
       * @param  {G.Group} group 图形分组，节点中图形对象的容器
       */
      afterDraw(cfg, group) {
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
    },
    // 继承内置节点类型的名字，例如基类 'single-node'，或 'circle', 'rect' 等
    // 当不指定该参数则代表不继承任何内置节点类型
    'image',
  );
}

export default TopoNodeTerminal;
