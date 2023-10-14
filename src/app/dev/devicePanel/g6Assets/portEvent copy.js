import G6 from "@antv/g6";
import { createUniqueString } from "@/utils/index.js";
import { ext } from '@antv/matrix-util';

export default {
  mounted() {
    const _this = this
    G6.registerNode(
      'port-node',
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
          let { width, height, img, label, x, y, portType, direction } = cfg;
          width = width || 40;
          height = height || 40;
          
          const keyShape = group.addShape('rect', {
            attrs: {
              x: -width/2,
              y: -height/2,
              width,
              height,
              portType: portType
            },
            name: 'port-rect-shape',
            draggable: true,
          });
  
          const imgShape = group.addShape('image', {
            attrs: {
              x: -width/2 - 0.5,
              y: -height/2 - 0.5,
              width: width - 1,
              height: height - 1,
              img: '/static/images/devicePanel/share.png',
            },
            name: 'port-image-shape',
            draggable: true,
          });
          const textShape = group.addShape('text', {
            position: "bottom",
            attrs: {
              x: (direction == 1 || direction == 3)? width / 2: direction == 2? (width + 2): -6,
              y: (direction == 2 || direction == 4)? height / 2: direction == 1? -6:  (height + 2),
              textAlign: 'center',
              textBaseline: 'middle',
              text: label,
              fontSize: 14,
              fill: _this.theme === 'dark'? '#FFFFFF': '#262626'
            },
            name: 'port-text-shape',
          });
  
          const transform = ext.transform;
          let keyShapeMatrix = keyShape.getMatrix();
          if (!keyShapeMatrix) keyShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
          const newKeyShapeMatrix = transform(keyShapeMatrix, [
            ['r', Math.PI / 2 * (direction - 1) ]
          ])
          keyShape.setMatrix(newKeyShapeMatrix)
  
          let imgShapeMatrix = imgShape.getMatrix();
          if (!imgShapeMatrix) imgShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
          const newImgShapeMatrix = transform(imgShapeMatrix, [
            ['r', Math.PI / 2 * (direction - 1) ]
          ])
          imgShape.setMatrix(newImgShapeMatrix)
  
          // let textShapeMatrix = textShape.getMatrix();
          // if (!textShapeMatrix) textShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
          // const newTextShapeMatrix = transform(textShapeMatrix, [
          //   ['r', Math.PI / 2 * (direction - 1) ]
          // ])
          // textShape.setMatrix(newTextShapeMatrix)
          return keyShape;
        },
        /**
         * 绘制后的附加操作，默认没有任何操作
         * @param  {Object} cfg 节点的配置项
         * @param  {G.Group} group 图形分组，节点中图形对象的容器
         */
        // afterDraw(cfg, group) { },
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
  
  },
  methods: {
    initPortEvent() {
      const graph = this.graph;
      graph.on("canvas:drop", (evt) => {
        const type = this.dragElementType;
        if ([1, 2, 3].includes(type)) {
          const width = type == 1? this.form.portIcon['electric'].width: type == 2? this.form.portIcon['optical'].width: this.form.portIcon['hybrid'].width
          const height = type == 1? this.form.portIcon['electric'].height: type == 2? this.form.portIcon['optical'].height: this.form.portIcon['hybrid'].height
          const config = {
            id: `temp_${createUniqueString()}`,
            label: this.form.detailModelList.length + 1,
            type: "port-node",
            direction: 1,
            width: width,
            height: height,
            x: evt.x,
            y: evt.y,
            portType: type,
            img: type == 1? 'device-panel-electric-rotate.svg': type == 2? 'device-panel-optical-rotate.svg': 'device-panel-hybrid-rotate.svg',
          };
          this.graphData.nodes.push(config)
        }
      });

      graph.on("canvas:dragend", (evt) => { });

      graph.on("canvas:click", (evt) => {
        const nodes = graph.findAllByState("node", "selected");
        nodes.forEach((item) => {
          item.clearStates("selected");
        });
      });

      graph.on("node:mouseenter", (evt) => {
        const { item } = evt;
        if(item._cfg.keyShape.cfg.name != 'panel-bg-rect-shape') {
          graph.setItemState(item, "hover", true);
        }
      });

      graph.on("node:mouseleave", (evt) => {
        const { item } = evt;
        // const tooltipDom = document.getElementsByClassName('g6-component-tooltip')[0];
        // // 快速滑动时，动画的延迟会让前后数据重叠，所以，直接干掉数据节点
        // tooltipDom.innerHTML = '';
        graph.setItemState(item, "hover", false);
      });

      graph.on("node:dragend", (evt) => {
        const { item } = evt;
        if(item._cfg.keyShape.cfg.name != 'panel-bg-rect-shape') {
          const { id } = item.getModel();
          this.editId = id;
        }
      });

      graph.on("node:click", (evt) => {
        const { item } = evt;
        if(item._cfg.keyShape.cfg.name != 'panel-bg-rect-shape') {
          graph.setItemState(item, "selected", !item.hasState("selected")); // 切换选中
        }
      });

      graph.on("contextmenu", (evt) => {
        this.onContextmenu(evt);
      })

    },
    onContextmenu(event) {
      event.preventDefault();
      event.stopPropagation();


      let items = [];
      if (event.item) {
        const type = event.item.getType();
        if (type === 'node') {
          const nodes = getNodes(event.item);
          items = items.concat(nodes)
        }
        if (items.length === 0) {
          return false;
        }
        this.$contextmenu({
          items,
          event,
          customClass: "custom-class",
          zIndex: 3,
          minWidth: 230,
        });
      }

    },
    getNodes(item) {
      const model = item.getModel();
      const { config } = model;
    
      let result = [];
      config.contextMenuInfo.forEach(item => {
        result.push({
          label: item,
          onClick: () => {
            this.$message.info('click');
          },
        })
      })
    
      return result;
    }
  },
}
