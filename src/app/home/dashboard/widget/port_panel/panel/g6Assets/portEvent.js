import G6 from "@antv/g6";
import {ext} from '@antv/matrix-util';
import devicePanelService from "@/api/dev/devicePanelService.js";
let portNodeRegisted = false // 端口面板的Node是否注册过，用来防止重复注册

export default {
  data() {
    return {
      timer: null,
    }
  },
  mounted() {
    if(!portNodeRegisted) {
      portNodeRegisted = true;
      const _this = this
      G6.registerNode(
        'port-node',
        {
          /**
           * 绘制节点，包含文本
           * @param  {Object} cfg 节点的配置项
           * @param  {G.Group} group 图形分组，节点中图形对象的容器
           * @return {G.Shape} 返回一个绘制的图形作为 keyShape，通过 node.get('keyShape') 可以获取。
           * 关于 keyShape 可参考文档 核心概念-节点/边/Combo-图形 Shape 与 keyShape
           */
          draw(cfg, group) {
            let {label, portType, blankNode, direction, portData, pcbSlotWidth, pcbSlotHeight, pcbSlotImg, pcb, slotData} = cfg;
            let nodeWidth = 0
            let nodeHeight = 0
            let img = ''
            if(portType === 4) {
              nodeWidth = pcbSlotWidth || 340
              nodeHeight = pcbSlotHeight || 50
              img = pcbSlotImg
            } else {
              if(pcb) { // pcb不为空，说明是板卡中的端口
                nodeWidth = portType == 1 ? pcb.portIcon['electric'].width : portType == 2 ? pcb.portIcon['optical'].width : pcb.portIcon['hybrid'].width
                nodeHeight = portType == 1 ? pcb.portIcon['electric'].height : portType == 2 ? pcb.portIcon['optical'].height : pcb.portIcon['hybrid'].height
                img = portType == 1 ? pcb.portIcon['electric'].working : portType == 2 ? pcb.portIcon['optical'].working : pcb.portIcon['hybrid'].working?.split(",")[0]
                if (portData != null) {
                  if (portData.ifAdminStatus == 1) { // 启用
                    if (portData.ifOperStatus == 1) { // 连接
                      img = portType == 1 ? pcb.portIcon['electric'].working : portType == 2 ? pcb.portIcon['optical'].working : portData.type == '电口' ? pcb.portIcon['hybrid'].working?.split(",")[0] : pcb.portIcon['hybrid'].working?.split(",")[1]
                    } else if (portData.ifOperStatus == 2) { // 未连接
                      img = portType == 1 ? pcb.portIcon['electric'].notWorking : portType == 2 ? pcb.portIcon['optical'].notWorking : pcb.portIcon['hybrid'].notWorking
                    }
                  } else if (portData.ifAdminStatus == 2) { // 禁用
                    img = portType == 1 ? pcb.portIcon['electric'].shutDown : portType == 2 ? pcb.portIcon['optical'].shutDown : pcb.portIcon['hybrid'].shutDown
                  }
                }
              } else {
                nodeWidth = portType == 1 ? _this.form.panel.portIcon['electric'].width : portType == 2 ? _this.form.panel.portIcon['optical'].width : _this.form.panel.portIcon['hybrid'].width
                nodeHeight = portType == 1 ? _this.form.panel.portIcon['electric'].height : portType == 2 ? _this.form.panel.portIcon['optical'].height : _this.form.panel.portIcon['hybrid'].height
                if (blankNode) { // 空白
                  img = portType == 1 ? _this.form.panel.portIcon['electric'].blank : portType == 2 ? _this.form.panel.portIcon['optical'].blank : _this.form.panel.portIcon['hybrid'].blank
                } else {
                  img = portType == 1 ? _this.form.panel.portIcon['electric'].working : portType == 2 ? _this.form.panel.portIcon['optical'].working : _this.form.panel.portIcon['hybrid'].working?.split(",")[0]
                  if (portData != null) {
                    if (portData.ifAdminStatus == 1) { // 启用
                      if (portData.ifOperStatus == 1) { // 连接
                        img = portType == 1 ? _this.form.panel.portIcon['electric'].working : portType == 2 ? _this.form.panel.portIcon['optical'].working : portData.type == '电口' ? _this.form.panel.portIcon['hybrid'].working?.split(",")[0] : _this.form.panel.portIcon['hybrid'].working?.split(",")[1]
                      } else if (portData.ifOperStatus == 2) { // 未连接
                        img = portType == 1 ? _this.form.panel.portIcon['electric'].notWorking : portType == 2 ? _this.form.panel.portIcon['optical'].notWorking : _this.form.panel.portIcon['hybrid'].notWorking
                      }
                    } else if (portData.ifAdminStatus == 2) { // 禁用
                      img = portType == 1 ? _this.form.panel.portIcon['electric'].shutDown : portType == 2 ? _this.form.panel.portIcon['optical'].shutDown : _this.form.panel.portIcon['hybrid'].shutDown
                    }
                  }
                }
              }
            }
  
            const transform = ext.transform;
            const keyShape = group.addShape('rect', {
              attrs: {
                x: -nodeWidth / 2,
                y: -nodeHeight / 2,
                width: nodeWidth,
                height: nodeHeight,
                portType: portType,
              },
              name: 'port-rect-shape',
              draggable: true,
            });
            let keyShapeMatrix = keyShape.getMatrix();
            if (!keyShapeMatrix) keyShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
            let newKeyShapeMatrix = null
            if(pcb) { 
              newKeyShapeMatrix = transform(keyShapeMatrix, [
               ['r', Math.PI / 2 * (slotData.direction - 1 + direction - 1)]
             ])
            } else {
              newKeyShapeMatrix = transform(keyShapeMatrix, [
                ['r', Math.PI / 2 * (direction - 1)]
              ])
            }
            keyShape.setMatrix(newKeyShapeMatrix)
            
            if(img) {
              let imgShape = null
              if(portType === 4) {
                let image = new Image();
                image.onload = () => {
                  imgShape = group.addShape('image', {
                    attrs: {
                      x: -image.width / 2,
                      y: -image.height / 2,
                      width: image.width,
                      height: image.height,
                      img: image,
                    },
                    name: 'port-image-shape',
                    draggable: false,
                  });
                  let imgShapeMatrix = imgShape.getMatrix();
                  if (!imgShapeMatrix) imgShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
                  const newImgShapeMatrix = transform(imgShapeMatrix, [
                    ['r', Math.PI / 2 * (direction - 1) ]
                  ])
                  imgShape.setMatrix(newImgShapeMatrix)
                };
                image.src = 'ops/api/v1/icon/download/' + img;
              } else {
                imgShape = group.addShape('image', {
                  attrs: {
                    x: -nodeWidth / 2,
                    y: -nodeHeight / 2,
                    width: nodeWidth,
                    height: nodeHeight,
                    img: 'ops/api/v1/icon/download/' + img,
                  },
                  name: 'port-image-shape',
                  draggable: false,
                });
                let imgShapeMatrix = imgShape.getMatrix();
                if (!imgShapeMatrix) imgShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
                let newImgShapeMatrix = null
                if(pcb) {
                  newImgShapeMatrix = transform(imgShapeMatrix, [
                    ['r', Math.PI / 2 * (slotData.direction - 1 + direction - 1) ]
                  ])
                } else {
                  newImgShapeMatrix = transform(imgShapeMatrix, [
                    ['r', Math.PI / 2 * (direction - 1) ]
                  ])
                }
                imgShape.setMatrix(newImgShapeMatrix)
              }
            }
  
            if (_this.form.panel.showType != 3 && portType !== 4) {
              if(pcb) {
                const textShape = group.addShape('text', {
                  attrs: {
                    x: 0,
                    y: 0,
                    textAlign: ((slotData.direction + direction) % 4 == 2 || (slotData.direction + direction) % 4 == 0)? 'center': (slotData.direction + direction) % 4 == 3? 'left': 'right',
                    textBaseline: 'middle',
                    text: label,
                    fontSize: 14,
                    fill: pcb.fontColor ? pcb.fontColor : '#FFFFFF'
                  },
                  name: 'port-text-shape',
                });
                let textShapeMatrix = textShape.getMatrix();
                if (!textShapeMatrix) textShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
                const offsetX = ((slotData.direction + direction) % 4 == 2 || (slotData.direction + direction) % 4 == 0) ? 0 : (slotData.direction + direction) % 4 == 3 ? (nodeHeight / 2) : (-nodeHeight / 2)
                const offsetY = ((slotData.direction + direction) % 4 == 3 || (slotData.direction + direction) % 4 == 1) ? 0 : (slotData.direction + direction) % 4 == 2 ? (-nodeHeight / 2 - 6) : (nodeHeight / 2 + 9)
                const newTextShapeMatrix = transform(textShapeMatrix, [
                  // ['r', Math.PI / 2 * (direction - 1) ],
                  ['t', offsetX, offsetY]
                ])
                textShape.setMatrix(newTextShapeMatrix)
              } else {
                const textShape = group.addShape('text', {
                  attrs: {
                    x: 0,
                    y: 0,
                    textAlign: (direction == 1 || direction == 3)? 'center': direction == 2? 'left': 'right',
                    textBaseline: 'middle',
                    text: label,
                    fontSize: 14,
                    fill: _this.form.panel.fontColor ? _this.form.panel.fontColor : '#FFFFFF'
                  },
                  name: 'port-text-shape',
                });
                let textShapeMatrix = textShape.getMatrix();
                if (!textShapeMatrix) textShapeMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    
                const offsetX = (direction == 1 || direction == 3) ? 0 : direction == 2 ? (nodeHeight / 2) : (-nodeHeight / 2)
                const offsetY = (direction == 2 || direction == 4) ? 0 : direction == 1 ? (-nodeHeight / 2 - 6) : (nodeHeight / 2 + 9)
    
                const newTextShapeMatrix = transform(textShapeMatrix, [
                  // ['r', Math.PI / 2 * (direction - 1) ],
                  ['t', offsetX, offsetY]
                ])
                textShape.setMatrix(newTextShapeMatrix)
              }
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

    }

  },
  methods: {
    initPortEvent() {
      const graph = this.graph;

      graph.on("canvas:dragend", (evt) => {
      });

      graph.on("canvas:click", (evt) => {
      });

      graph.on("node:mouseenter", (evt) => {
        const {item} = evt;
        graph.setItemState(item, "hover", true);
        const model = item.getModel()
        if (model.portData == null) {
          return
        }

        if (this.timer) clearTimeout(this.timer);
        this.timer = window.setTimeout(() => {
          this.timer = null;
          this.tooltipPortData = {
            portType: 1,
            data: {}
          }
          devicePanelService.getPortData(this.settingData.resourceId, model.portData.index).then(res => {
            if (res.status == 200) {
              const data = res.data
              let portData = {}
              let portType = null
              if (model.portType == 1) { // 电口
                // portData = {...model.portData, ...{ifSpeed: data.ifSpeed}, ...{bwUsage: data.bwUsage}, ...{flowRate: data.flowRate}, ...{per: data.per}, ...{ber: data.ber}}
                portType = 1
                portData = {...model.portData}
                if (data.ifSpeed != undefined) {
                  portData.ifSpeed = data.ifSpeed
                }
                if (data.bwUsage != undefined) {
                  portData.bwUsage = data.bwUsage
                }
                if (data.flowRate != undefined) {
                  portData.flowRate = data.flowRate
                }
                if (data.per != undefined) {
                  portData.per = data.per
                }
                if (data.ber != undefined) {
                  portData.ber = data.ber
                }
              } else if (model.portType == 2) { // 光口
                // portData = {...model.portData, ...{bitRate: data.bitRate}, ...{txPowerBm: data.txPowerBm}, ...{rxPowerBm: data.rxPowerBm}, ...{temperature: data.temperature}}
                portType = 2
                portData = {...model.portData}
                if (data.bitRate != undefined) {
                  portData.bitRate = data.bitRate
                }
                if (data.txPowerBm != undefined) {
                  portData.txPowerBm = data.txPowerBm
                }
                if (data.rxPowerBm != undefined) {
                  portData.rxPowerBm = data.rxPowerBm
                }
                if (data.temperature != undefined) {
                  portData.temperature = data.temperature
                }
              } else if (model.portType == 3) { // 光电混合口
                portData = {...model.portData}
                if (portData.type == '电口') {
                  portType = 1
                  if (data.ifSpeed != undefined) {
                    portData.ifSpeed = data.ifSpeed
                  }
                  if (data.bwUsage != undefined) {
                    portData.bwUsage = data.bwUsage
                  }
                  if (data.flowRate != undefined) {
                    portData.flowRate = data.flowRate
                  }
                  if (data.per != undefined) {
                    portData.per = data.per
                  }
                  if (data.ber != undefined) {
                    portData.ber = data.ber
                  }
                } else if (portData.type == '光口') {
                  portType = 2
                  if (data.bitRate != undefined) {
                    portData.bitRate = data.bitRate
                  }
                  if (data.txPowerBm != undefined) {
                    portData.txPowerBm = data.txPowerBm
                  }
                  if (data.rxPowerBm != undefined) {
                    portData.rxPowerBm = data.rxPowerBm
                  }
                  if (data.temperature != undefined) {
                    portData.temperature = data.temperature
                  }
                }
              }
              const liHtml = this.fetchTooltipMenu(portType, portData);
              const tooltipDoms = document.getElementsByClassName('port-detail-tooltip')
              if (tooltipDoms && tooltipDoms.length > 0) {
                const tooltipDomsLen = tooltipDoms.length
                let tooltipDom = null
                for (let i = tooltipDomsLen - 1; i >= 0; i--) {
                  const ul = tooltipDoms[i].getElementsByTagName("ul")[0]
                  if (ul == null) {
                    continue
                  }
                  const key = ul.getAttribute("key")
                  if (key == model.portData.key) {
                    tooltipDom = tooltipDoms[i]
                    break
                  }
                }
                if (tooltipDom) {
                  tooltipDom.innerHTML = liHtml
                }
              }
            }
          })
        }, 5000)
      });
      graph.on("node:mousemove", (evt) => {
        const model = evt.item.getModel()
        const tooltipDoms = document.getElementsByClassName('port-detail-tooltip')
        if (tooltipDoms && tooltipDoms.length > 0) {
          const tooltipDomsLen = tooltipDoms.length
          let tooltipDom = null
          for (let i = tooltipDomsLen - 1; i >= 0; i--) {
            const ul = tooltipDoms[i].getElementsByTagName("ul")[0]
            if (ul == null) {
              continue
            }
            const key = ul.getAttribute("key")
            if (key == model.portData.key) {
              tooltipDom = tooltipDoms[i]
              break
            }
          }
          if (tooltipDom) {
            const tooltipClientX = evt.clientX
            const tooltipClientY = evt.clientY
            tooltipDom.style.left = tooltipClientX + 10 + 'px'
            tooltipDom.style.top = tooltipClientY + 10 + 'px'
          }
        }
      })

      graph.on("node:mouseleave", (evt) => {
        if (this.timer) {
          clearTimeout(this.timer);
          this.timer = null;
        }
      });

      graph.on("node:dragend", (evt) => {
      });

      graph.on("contextmenu", (evt) => {

      })

    },
    tooltip() {
      const container = document.querySelector('body')
      return new G6.Tooltip({
        className: 'port-detail-tooltip',
        container: container,
        offsetX: 10,
        offsetY: 10,
        // the types of items that allow the tooltip show up
        // 允许出现 tooltip 的 item 类型
        shouldBegin: (evt) => {
          const model = evt.item.getModel();
          if (model.portData == null) {
            return false
          }

          return true;
        },
        // itemTypes: ['node'],
        // custom the tooltip's content
        // 自定义 tooltip 内容
        getContent: (evt) => {
          const {item} = evt;
          const model = item.getModel()
          if (model.portData == null) {
            return ''
          }
          let portType = null
          if (model.portType == 1) {
            portType = 1
          } else if (model.portType == 2) {
            portType = 2
          } else if (model.portType == 3) {
            if (model.portData.type == '电口') {
              portType = 1
            } else if (model.portData.type == '光口') {
              portType = 2
            }
          }
          return this.fetchTooltipMenu(portType, model.portData);
        },
      });
    },
    fetchTooltipMenu(portType, data) {
      if (portType == 1) { // 电口
        return `
        <ul key=${data.key}>
          <li>
            <span class="label">端口名称：</span>
            <span class="text">${data.name != null ? data.name : ''}</span>
          </li>
          <li>
            <span class="label">端口描述：</span>
            <span class="text">${data.description != null ? data.description : ''}</span>
          </li>
          <li>
            <span class="label">端口类型：</span>
            <span class="text">${data.type != null ? data.type : ''}</span>
          </li>
          <li>
            <span class="label">Vlans：</span>
            <span class="text">${data.vlan != null ? data.vlan : ''}</span>
          </li>
          <li>
            <span class="label">汇聚口：</span>
            <span class="text">${data.lagId != null ? data.lagId : ''}</span>
          </li>
          <li>
            <span class="label">管理状态：</span>
            <span class="text" style="${data.ifAdminStatus == 1 ? 'color: #52BC47;' : data.ifAdminStatus == 2 ? 'color: #EC3F3F;' : ''}">${data.ifAdminStatus == 1 ? '启用' : data.ifAdminStatus == 2 ? '禁用' : ''}</span>
          </li>
          <li>
            <span class="label">运行状态：</span>
            <span class="text" style="${data.ifOperStatus == 1 ? 'color: #52BC47;' : data.ifOperStatus == 2 ? 'color: #EC3F3F;' : ''}">${data.ifOperStatus == 1 ? '已连接' : data.ifOperStatus == 2 ? '未连接' : ''}</span>
          </li>
          <li>
            <span class="label">带宽：</span>
            <span class="text">${data.ifSpeed != null ? this.changeUnit(data.ifSpeed, data.ifSpeedUnit, 0) : ''}</span>
          </li>
          <li>
            <span class="label">负载：</span>
            <span class="text">${data.bwUsage != null ? this.changeUnit(data.bwUsage, data.bwUsageUnit) : ''}</span>
          </li>
          <li>
            <span class="label">流量速率：</span>
            <span class="text">${data.flowRate != null ? this.changeUnit(data.flowRate, data.flowRateUnit) : ''}</span>
          </li>
          <li>
            <span class="label">丢包率：</span>
            <span class="text">${data.per != null ? this.changeUnit(data.per, data.perUnit) : ''}</span>
          </li>
          <li>
            <span class="label">误码率：</span>
            <span class="text">${data.ber != null ? this.changeUnit(data.ber, data.berUnit) : ''}</span>
          </li>
        </ul>
      `
      } else if (portType == 2) { // 光口
        return `
        <ul key=${data.key}>
          <li>
            <span class="label">端口名称：</span>
            <span class="text">${data.name != null ? data.name : ''}</span>
          </li>
          <li>
            <span class="label">端口描述：</span>
            <span class="text">${data.description != null ? data.description : ''}</span>
          </li>
          <li>
            <span class="label">端口类型：</span>
            <span class="text">${data.type != null ? data.type : ''}</span>
          </li>
          <li>
            <span class="label">Vlans：</span>
            <span class="text">${data.vlan != null ? data.vlan : ''}</span>
          </li>
          <li>
            <span class="label">汇聚口：</span>
            <span class="text">${data.lagId != null ? data.lagId : ''}</span>
          </li>
          <li>
            <span class="label">管理状态：</span>
            <span class="text" style="${data.ifAdminStatus == 1 ? 'color: #52BC47;' : data.ifAdminStatus == 2 ? 'color: #EC3F3F;' : ''}">${data.ifAdminStatus == 1 ? '启用' : data.ifAdminStatus == 2 ? '禁用' : ''}</span>
          </li>
          <li>
            <span class="label">运行状态：</span>
            <span class="text" style="${data.ifOperStatus == 1 ? 'color: #52BC47;' : data.ifOperStatus == 2 ? 'color: #EC3F3F;' : ''}">${data.ifOperStatus == 1 ? '已连接' : data.ifOperStatus == 2 ? '未连接' : ''}</span>
          </li>
          <li>
            <span class="label">传输速率：</span>
            <span class="text">${data.bitRate != null ? parseInt(data.bitRate * 100) / 100 + data.bitRateUnit : ''}</span>
          </li>
          <li>
            <span class="label">发送功率：</span>
            <span class="text">${data.txPowerBm != null ? this.changeUnit(data.txPowerBm, data.txPowerBmUnit) : ''}</span>
          </li>
          <li>
            <span class="label">接收功率：</span>
            <span class="text">${data.rxPowerBm != null ? this.changeUnit(data.rxPowerBm, data.rxPowerBmUnit) : ''}</span>
          </li>
          <li>
            <span class="label">温度：</span>
            <span class="text">${data.temperature != null ? this.changeUnit(data.temperature, data.temperatureUnit) : ''}</span>
          </li>
        </ul>
      `
      }
    },
    changeUnit(value, unit, fixed) {
      if (unit == null || unit == '') {
        return value
      } else if (unit == '%') {
        return value + unit
      } else {
        return this.__tFormatUnit({value: value, unit: unit, fixed: fixed})
      }
    }
  },
}
