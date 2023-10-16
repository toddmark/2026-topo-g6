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
          let { label, portType, direction } = cfg;
          const width = portType == 1? _this.form.portIcon['electric'].width: portType == 2? _this.form.portIcon['optical'].width: _this.form.portIcon['hybrid'].width
          const height = portType == 1? _this.form.portIcon['electric'].height: portType == 2? _this.form.portIcon['optical'].height: _this.form.portIcon['hybrid'].height
          const img = portType == 1? 'device-panel-electric-rotate.svg': portType == 2? 'device-panel-optical-rotate.svg': 'device-panel-hybrid-rotate.svg'
          const keyShape = group.addShape('image', {
            attrs: {
              x: -width / 2,
              y: -height / 2,
              width,
              height,
              portType: portType,
              img: '/static/images/devicePanel/' + img,
            },
            name: 'port-image-shape',
            draggable: true,
          });
          
  
          const transform = ext.transform;
          let keyShapeMatrix = keyShape.getMatrix();
          if (!keyShapeMatrix) keyShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
          const newKeyShapeMatrix = transform(keyShapeMatrix, [
            ['r', Math.PI / 2 * (direction - 1) ]
          ])
          keyShape.setMatrix(newKeyShapeMatrix)
  
          if(_this.form.showType != 3) {
            const textShape = group.addShape('text', {
              attrs: {
                x: 0,
                y: 0,
                textAlign: 'center',
                textBaseline: 'middle',
                text: label,
                fontSize: 14,
                fill: _this.theme === 'dark'? '#FFFFFF': '#262626'
              },
              name: 'port-text-shape',
            });
            let textShapeMatrix = textShape.getMatrix();
            if (!textShapeMatrix) textShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  
            const offsetX = (direction == 1 || direction == 3)? 0: direction == 2? (height / 2 + 6): (-height / 2 - 6)
            const offsetY = (direction == 2 || direction == 4)? 0: direction == 1? (-height / 2 - 6): (height / 2 + 6)
  
            const newTextShapeMatrix = transform(textShapeMatrix, [
              ['r', Math.PI / 2 * (direction - 1) ],
              ['t', offsetX, offsetY]
            ])
            textShape.setMatrix(newTextShapeMatrix)
          }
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
          const config = {
            id: `temp_${createUniqueString()}`,
            label: this.graphData.nodes.length + 1,
            type: "port-node",
            direction: 1,
            x: evt.x,
            y: evt.y,
            portType: type
          };
          this.graphData.nodes.push(config)
          graph.data(this.graphData)
          graph.render()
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
        graph.setItemState(item, "hover", true);
      });

      graph.on("node:mouseleave", (evt) => {
        const { item } = evt;
        // const tooltipDom = document.getElementsByClassName('g6-component-tooltip')[0];
        // // 快速滑动时，动画的延迟会让前后数据重叠，所以，直接干掉数据节点
        // tooltipDom.innerHTML = '';
        graph.setItemState(item, "hover", false);
      });

      graph.on("node:dragend", (evt) => {
      });

      graph.on("node:click", (evt) => {
        const { item } = evt;
        const selected = item.hasState("selected")
        console.log('item.hasState("selected"):', item.hasState("selected"));
        graph.setItemState(item, "selected", !selected); // 切换选中
      });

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
    },
    getAlignType(type, nodeItems){
      const yAxis = ['verticalCenter', 'top', 'bottom', 'verticalAvg'];
      let sortableX = []
      let sortableY = []
      if (yAxis.includes(type)) {
        sortableY = nodeItems.sort((a, b) => {
          return a.getModel().y - b.getModel().y;
        });
      } else {
        sortableX = nodeItems.sort((a, b) => {
          return a.getModel().x - b.getModel().x;
        });
      }
    
      let nodes = nodeItems.map(item => item.getModel());
      const allX = nodes.map(item => item.x);
      const allY = nodes.map(item => item.y);
      const minX = Math.min(...allX);
      const maxX = Math.max(...allX);
      const minY = Math.min(...allY);
      const maxY = Math.max(...allY);
      const result = [];
      switch (type) {
        case "left":
          sortableX.forEach(item => {
            result.push({ node: item, model: { ...item.getModel(), x: minX } })
          })
          break;
        case "right":
          sortableX.forEach(item => {
            result.push({ node: item, model: { ...item.getModel(), x: maxX } })
          })
          break;
        case "centerHorizontal":
          const targetX = (maxX + minX) / 2;
          sortableX.forEach(item => {
            result.push({ node: item, model: { ...item.getModel(), x: targetX } })
          })
          break;
        case "verticalCenter":
          const targetY = (maxY + minY) / 2;
          sortableY.forEach(item => {
            result.push({ node: item, model: { ...item.getModel(), y: targetY } })
          })
          break;
        case "top":
          sortableY.forEach(item => {
            result.push({ node: item, model: { ...item.getModel(), y: minY } })
          })
          break;
        case "bottom":
          sortableY.forEach(item => {
            result.push({ node: item, model: { ...item.getModel(), y: maxY } })
          })
          break;
        case "horizontalAvg":
          const avgX = (maxX - minX) / (nodes.length - 1);
          sortableX.forEach((item, index) => {
            const offX = sortableX[0].getModel().x + index * avgX;
            result.push({ node: item, model: { ...item.getModel(), x: offX } })
          })
          break;
        case "verticalAvg":
          const avgY = (maxY - minY) / (nodes.length - 1);
          sortableY.forEach((item, index) => {
            const offY = sortableY[0].getModel().y + index * avgY;
            result.push({ node: item, model: { ...item.getModel(), y: offY } })
          })
          break;
    
        default:
          break;
      }
      return result;
    }
  },
}
