import G6 from "@antv/g6";
import { createUniqueString } from "@/utils/index.js";
import { ext } from '@antv/matrix-util';

export default {
  mounted() {
    const _this = this
    G6.registerNode(
      'port-node-design',
      {
        /**
         * 绘制节点，包含文本
         * @param  {Object} cfg 节点的配置项
         * @param  {G.Group} group 图形分组，节点中图形对象的容器
         * @return {G.Shape} 返回一个绘制的图形作为 keyShape，通过 node.get('keyShape') 可以获取。
         * 关于 keyShape 可参考文档 核心概念-节点/边/Combo-图形 Shape 与 keyShape
         */
        draw(cfg, group) {
          let { label, portType, direction, width, height} = cfg;
          let nodeWidth = 0
          let nodeHeight = 0
          let img = ''
          if(portType === 4) {
            nodeWidth = width || 340
            nodeHeight = height || 50
          } else {
            nodeWidth = portType == 1? _this.form.portIcon['electric'].width: portType == 2? _this.form.portIcon['optical'].width: _this.form.portIcon['hybrid'].width
            nodeHeight = portType == 1? _this.form.portIcon['electric'].height: portType == 2? _this.form.portIcon['optical'].height: _this.form.portIcon['hybrid'].height
            img = portType == 1? 'device-panel-electric-rotate.svg': portType == 2? 'device-panel-optical-rotate.svg': 'device-panel-hybrid-rotate.svg'
          }

          let keyShape = null
          if(portType === 4) {
            keyShape = group.addShape('rect', {
              attrs: {
                x: -nodeWidth / 2,
                y: -nodeHeight / 2,
                width: nodeWidth,
                height: nodeHeight,
                portType: portType,
                fill: '#147BF4',
                opacity: 0.16
              },
              name: 'port-pcb-design-shape',
              draggable: true,
            });        
          } else {
            keyShape = group.addShape('rect', {
              attrs: {
                x: -nodeWidth / 2,
                y: -nodeHeight / 2,
                width: nodeWidth,
                height: nodeHeight,
                portType: portType,
              },
              name: 'port-rect-design-shape',
              draggable: true,
            });
          }
          const transform = ext.transform;
          let keyShapeMatrix = keyShape.getMatrix();
          if (!keyShapeMatrix) keyShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
          const newKeyShapeMatrix = transform(keyShapeMatrix, [
            ['r', Math.PI / 2 * (direction - 1) ]
          ])
          keyShape.setMatrix(newKeyShapeMatrix)

          if(img) {
            const imgShape = group.addShape('image', {
              attrs: {
                x: -nodeWidth / 2,
                y: -nodeHeight / 2,
                width: nodeWidth,
                height: nodeHeight,
                img: '/static/images/devicePanel/' + img,
              },
              name: 'port-image-design-shape',
              draggable: true,
            });
            let imgShapeMatrix = imgShape.getMatrix();
            if (!imgShapeMatrix) imgShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
            const newImgShapeMatrix = transform(imgShapeMatrix, [
              ['r', Math.PI / 2 * (direction - 1) ]
            ])
            imgShape.setMatrix(newImgShapeMatrix)
          }

          if(_this.form.showType != 3) {
            const textShape = group.addShape('text', {
              attrs: {
                x: 0,
                y: 0,
                textAlign: (direction == 1 || direction == 3)? 'center': direction == 2? 'left': 'right',
                textBaseline: 'middle',
                text: label,
                fontSize: 14,
                fill: _this.form.fontColor? _this.form.fontColor: '#FFFFFF'
              },
              name: 'port-text-design-shape',
            });
            let textShapeMatrix = textShape.getMatrix();
            if (!textShapeMatrix) textShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  
            const offsetX = (direction == 1 || direction == 3)? 0: direction == 2? (nodeHeight / 2): (-nodeHeight / 2)
            const offsetY = (direction == 2 || direction == 4)? 0: direction == 1? (-nodeHeight / 2 - 6): (nodeHeight / 2 + 9)
  
            const newTextShapeMatrix = transform(textShapeMatrix, [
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
        if ([1, 2, 3, 4].includes(type)) { // 电口，光口，光电混合口，板卡
          let minX = 0
          let minY = 0
          let maxX = 0
          let maxY = 0
          let width = 0
          let height = 0
          if(type === 4) {
            width = 340
            height = 50
          } else {
            width = type == 1? this.form.portIcon['electric'].width: type == 2? this.form.portIcon['optical'].width: this.form.portIcon['hybrid'].width
            height = type == 1? this.form.portIcon['electric'].height: type == 2? this.form.portIcon['optical'].height: this.form.portIcon['hybrid'].height
          }
          minX = 0 + width / 2
          minY = 0 + height / 2
          maxX = this.panelWidth - width / 2
          maxY = this.panelHeight - height / 2
          let x = evt.x
          let y = evt.y
          if (x < minX) { 
            x = minX
          } else if (x > maxX) {
            x = maxX
          }
          if (y < minY) { 
            y = minY
          } else if (y > maxY) {  
            y = maxY
          }

          const config = {
            id: `temp_${createUniqueString()}`,
            label: this.graphData.nodes.length + 1,
            type: "port-node-design",
            direction: 1,
            x: x,
            y: y,
            portType: type,
            width,
            height
          };
          this.graphData.nodes.push(config)
          graph.data(this.graphData)
          graph.render()
        }
      });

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
      graph.on('node:dragstart', evt => {
        this.graph.get('canvas').set('localRefresh', false)
      })
      graph.on('node:drag', evt => { 
        const { item } = evt;
        const model = item.getModel()
        const direction = model.direction
        let x = model.x
        let y = model.y

        let minX = 0
        let minY = 0
        let maxX = 0
        let maxY = 0
        let horizontalWidth = 0
        let verticalHeight = 0
        if(model.portType === 4) {
          const width = model.width
          const height = model.height
          horizontalWidth = (direction == 1 || direction == 3)? width: height
          verticalHeight = (direction == 1 || direction == 3)? height: width
        } else {
          const width = model.portType == 1? this.form.portIcon['electric'].width: model.portType == 2? this.form.portIcon['optical'].width: this.form.portIcon['hybrid'].width
          const height = model.portType == 1? this.form.portIcon['electric'].height: model.portType == 2? this.form.portIcon['optical'].height: this.form.portIcon['hybrid'].height
          horizontalWidth = (direction == 1 || direction == 3)? width: height
          verticalHeight = (direction == 1 || direction == 3)? height: width
        }
        minX = 0 + horizontalWidth / 2
        minY = 0 + verticalHeight / 2
        maxX = this.panelWidth - horizontalWidth / 2
        maxY = this.panelHeight - verticalHeight / 2
        let flag = false
        if (x < minX) { 
          flag = true
        } else if (x > maxX) {
          flag = true
        }
        if (y < minY) { 
          flag = true
        } else if (y > maxY) {  
          flag = true
        }
        if(flag) {
          evt.stopPropagation();  
          evt.preventDefault();
          evt.bubbles = false
          evt.propagationStopped = true
        }
      });
      
      graph.on("node:dragend", (evt) => {
        if(!this.selectedItems || this.selectedItems.length == 0 || this.selectedItems.length == 1) {
          const { item } = evt;  
          const model = item.getModel()
          const direction = model.direction
          let x = model.x
          let y = model.y 
          let minX = 0
          let minY = 0
          let maxX = 0
          let maxY = 0
          let horizontalWidth = 0
          let verticalHeight = 0
          if(model.portType === 4) {
            const width = model.width
            const height = model.height
            horizontalWidth = (direction == 1 || direction == 3)? width: height
            verticalHeight = (direction == 1 || direction == 3)? height: width
          } else {
            const width = model.portType == 1? this.form.portIcon['electric'].width: model.portType == 2? this.form.portIcon['optical'].width: this.form.portIcon['hybrid'].width
            const height = model.portType == 1? this.form.portIcon['electric'].height: model.portType == 2? this.form.portIcon['optical'].height: this.form.portIcon['hybrid'].height
            horizontalWidth = (direction == 1 || direction == 3)? width: height
            verticalHeight = (direction == 1 || direction == 3)? height: width
          }
          minX = 0 + horizontalWidth / 2
          minY = 0 + verticalHeight / 2
          maxX = this.panelWidth - horizontalWidth / 2
          maxY = this.panelHeight - verticalHeight / 2
          let flag = false
          if (x < minX) { 
            x = minX
            flag = true
          } else if (x > maxX) {
            x = maxX
            flag = true
          }
          if (y < minY) { 
            y = minY
            flag = true
          } else if (y > maxY) {  
            y = maxY
            flag = true
          }
          if(flag) {
            item.updatePosition({
              x: x,
              y: y
            })
          }
        } else { //多个元素一起拖拽
          let minX = 0
          let minY = 0
          let maxX = 0
          let maxY = 0
          // 寻找图元最左/上/右/下边缘对应的图元
          const firstEle = this.selectedItems[0]
          const firstEleModel = firstEle.getModel()
          const firstDirection = firstEleModel.direction
          let firstHorizontalWidth = 0
          let firstVerticalHeight = 0
          if(firstEleModel.portType === 4) {
            const firstWidth = firstEleModel.width
            const firstHeight = firstEleModel.height
            firstHorizontalWidth = (firstDirection == 1 || firstDirection == 3)? firstWidth: firstHeight
            firstVerticalHeight = (firstDirection == 1 || firstDirection == 3)? firstHeight: firstWidth
          } else {
            const firstWidth = firstEleModel.portType == 1? this.form.portIcon['electric'].width: firstEleModel.portType == 2? this.form.portIcon['optical'].width: this.form.portIcon['hybrid'].width
            const firstHeight = firstEleModel.portType == 1? this.form.portIcon['electric'].height: firstEleModel.portType == 2? this.form.portIcon['optical'].height: this.form.portIcon['hybrid'].height
            firstHorizontalWidth = (firstDirection == 1 || firstDirection == 3)? firstWidth: firstHeight
            firstVerticalHeight = (firstDirection == 1 || firstDirection == 3)? firstHeight: firstWidth
          }
          let leftMeta = {
            ele: firstEle,
            width: firstHorizontalWidth,
            height: firstVerticalHeight
          }
          let topMeta = {
            ele: firstEle,
            width: firstHorizontalWidth,
            height: firstVerticalHeight
          }
          let rightMeta = {
            ele: firstEle,
            width: firstHorizontalWidth,
            height: firstVerticalHeight
          }
          let bottomMeta = {
            ele: firstEle,
            width: firstHorizontalWidth,
            height: firstVerticalHeight
          }
          this.selectedItems.forEach(ele => {
            const eleModel = ele.getModel()
            const direction = eleModel.direction
            let horizontalWidth = 0
            let verticalHeight = 0
            if(eleModel.portType === 4) {
              const width = eleModel.width
              const height = eleModel.height
              horizontalWidth = (direction == 1 || direction == 3)? width: height
              verticalHeight = (direction == 1 || direction == 3)? height: width
            } else {
              const width = eleModel.portType == 1? this.form.portIcon['electric'].width: eleModel.portType == 2? this.form.portIcon['optical'].width: this.form.portIcon['hybrid'].width
              const height = eleModel.portType == 1? this.form.portIcon['electric'].height: eleModel.portType == 2? this.form.portIcon['optical'].height: this.form.portIcon['hybrid'].height
              horizontalWidth = (direction == 1 || direction == 3)? width: height
              verticalHeight = (direction == 1 || direction == 3)? height: width
            }
            if(minX > eleModel.x - horizontalWidth / 2) {
              minX = eleModel.x - horizontalWidth / 2
              leftMeta = {
                ele,
                width: horizontalWidth,
                height: verticalHeight
              }
            }
            if(minY > eleModel.y - verticalHeight / 2) {
              minY = eleModel.y - verticalHeight / 2
              topMeta = {
                ele,
                width: horizontalWidth,
                height: verticalHeight
              }
            }
            if(maxX < eleModel.x + horizontalWidth / 2) {
              maxX = eleModel.x + horizontalWidth / 2
              rightMeta = {
                ele,
                width: horizontalWidth,
                height: verticalHeight
              }
            }
            if(maxY < eleModel.y + verticalHeight / 2) {
              maxY = eleModel.y + verticalHeight / 2
              bottomMeta = {
                ele,
                width: horizontalWidth,
                height: verticalHeight
              }
            }
          })
          let flag = false
          let offsetX = 0
          let offsetY = 0
          if (leftMeta.ele.getModel().x < leftMeta.width / 2) {
            offsetX = leftMeta.width / 2 - leftMeta.ele.getModel().x
            flag = true
          } else if(rightMeta.ele.getModel().x > this.panelWidth - rightMeta.width / 2) {
            offsetX = this.panelWidth - rightMeta.width / 2 - rightMeta.ele.getModel().x
            flag = true
          }
          if(topMeta.ele.getModel().y < topMeta.height / 2) {
            offsetY = topMeta.height / 2 - topMeta.ele.getModel().y
            flag = true
          } else if(bottomMeta.ele.getModel().y > this.panelHeight - bottomMeta.height / 2) {
            offsetY = this.panelHeight - bottomMeta.height / 2 - bottomMeta.ele.getModel().y
            flag = true
          }
          // console.log('leftMeta, topMeta, rightMeta, bottomMeta:', leftMeta.ele.getModel().label, topMeta.ele.getModel().label, rightMeta.ele.getModel().label, bottomMeta.ele.getModel().label);
          // console.log('offsetX, offsetY:', offsetX, offsetY);
          if(flag) {
            this.selectedItems.forEach(ele => {
              const eleModel = ele.getModel()
              ele.updatePosition({
                x: eleModel.x + offsetX,
                y: eleModel.y + offsetY
              })
            })
          }
        }
        this.graph.get('canvas').set('localRefresh', true)
      });

      graph.on("node:click", (evt) => {
      });

      graph.on("canvas:dragstart", (evt) => {
        this.graph.get('canvas').set('localRefresh', false)
      });

      graph.on("canvas:dragend", (evt) => {
        this.graph.get('canvas').set('localRefresh', true)
      });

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
