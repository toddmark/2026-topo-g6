import G6 from "@antv/g6";
import { formatUnit } from "./util";

let isRegister = false
export const reportLevelColor = {
  HIGH: {
    bdColor: '#F84040',
    bgColor: '#FEF0F0',
    color: '#E52626'
  },
  MED: {
    bdColor: '#FF8A00',
    bgColor: '#FFF6EB',
    color: '#FF8A00 '
  },
  LOW: {
    bdColor: '#39ADFF',
    bgColor: '#EFF8FF',
    color: '#39ADFF '
  },
  NONE: {
    bdColor: '#339F28',
    bgColor: '#EFF7EE',
    color: '#34982A '
  }
}

export const getLevelColor = (level) => {
  return reportLevelColor[level].color
}

// 自定义节点、边
export const registerG6NodeAndEdge = function (args = {}) {
  if(isRegister) {
    return
  }
  isRegister = true

  const { vm } = args;

  /**
         * 自定义节点
         */
  G6.registerNode(
    'flow-rect',
    {
      shapeType: 'flow-rect',
      draw(cfg, group) {
        const {
          id,
          name = '',
          collapsed,
          nodeInfo,
        } = cfg;
        const rectConfig = {
          width: 200,
          height: 50,
          lineWidth: 1,
          fontSize: 12,
          // fill: '#fff',
          radius: 4,
          // stroke: grey,
          opacity: 1,
        };

        const nodeOrigin = {
          x: 0,
          y: 0,
        };

        const textConfig = {
          textAlign: 'left',
          textBaseline: 'middle',
        };
        const rectWidth = nodeInfo.nodeLevel === 5? 280: rectConfig.width
        const rectHeight = (nodeInfo.nodeLevel === 4 || nodeInfo.nodeLevel === 5)? 64: rectConfig.height
        const rect = group.addShape('rect', {
          attrs: {
            x: nodeOrigin.x,
            y: nodeOrigin.y,
            ...rectConfig,
            width: rectWidth,
            height: rectHeight,
            fill: reportLevelColor[nodeInfo.alarmLevel].bgColor,
            stroke: reportLevelColor[nodeInfo.alarmLevel].bdColor,
          },
          name: 'main-rect-shape'
        });

        const rectBBox = rect.getBBox();
        let nameLength = nodeInfo.nodeLevel === 5? 32: nodeInfo.nodeLevel === 3? 10: (nodeInfo.nodeLevel === 1 || nodeInfo.nodeLevel === 2)? 13: 28
        group.addShape('text', {
          attrs: {
            ...textConfig,
            x: 12 + nodeOrigin.x,
            y: (nodeInfo.nodeLevel === 1 || nodeInfo.nodeLevel === 2 || nodeInfo.nodeLevel === 3)? rectBBox.height / 2: nodeOrigin.y + 16,
            text: name.length > nameLength ? name.substr(0, nameLength) + '...' : name,
            fontSize: 12,
            // opacity: 0.85,
            fill: '#262626',
            cursor: 'pointer',
          },
          // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
          name: 'name-shape',
        });
        if(nodeInfo.nodeLevel === 3) {
          let text = '详情'
          if(nodeInfo.type === 'COUNT') {
            text = nodeInfo.value
          } else if(nodeInfo.type === 'SINGLE') {
            const {
              value,
              unit,
              item: itemName,
              params: { indicator: indicatorName },
            } = nodeInfo;
            text = formatUnit({ vm, indicatorName, itemName, value, unit });
          }
          const hasChildren = nodeInfo.instances && nodeInfo.instances.length > 0
          if(nodeInfo.type === 'SINGLE' || (nodeInfo.type !== 'COUNT' && !hasChildren)) {
            group.addShape('text', {
              attrs: {
                ...textConfig,
                x: nodeOrigin.x + rectBBox.width - 20,
                y: rectBBox.height / 2,
                text: text,
                textAlign: 'right',
                fontSize: 12,
                opacity: 0.85,
                fill: '#262626',
                cursor: 'default',
              },
              // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
              name: 'data-list-text-shape',
            });
          } else {
            group.addShape('text', {
              attrs: {
                ...textConfig,
                x: nodeOrigin.x + rectBBox.width - 20,
                y: rectBBox.height / 2,
                text: text,
                textAlign: 'right',
                fontSize: 12,
                opacity: 0.85,
                fill: '#39ADFF',
                cursor: 'pointer',
              },
              // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
              name: 'data-list-shape',
              tableData: nodeInfo.instances || [],
              nodeInfo: nodeInfo
            });

          }
        }
        if(nodeInfo.nodeLevel === 4) {
          group.addShape('text', {
            attrs: {
              ...textConfig,
              x: 12 + nodeOrigin.x,
              y: nodeOrigin.y + rectBBox.height - 8,
              text: nodeInfo.params.label + '：' + nodeInfo.value + nodeInfo.params.unit,
              textBaseline: 'bottom',
              fontSize: 12,
              // opacity: 0.85,
              fill: '#262626',
              cursor: 'pointer',
            },
            // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
            name: 'text-data-4-shape',
          });

        } else if(nodeInfo.nodeLevel === 5) {
          const cols = nodeInfo.columns.filter(col => col.name !== 'ip')
          if(cols && cols.length > 0) {
            let val = nodeInfo.data[cols[0].name]
            if(val != null && val !== '') {
              val += cols[0].unit
            }
            const leftText = cols[0].label + '：' + val
            group.addShape('text', {
              attrs: {
                ...textConfig,
                x: 12 + nodeOrigin.x,
                y: nodeOrigin.y + rectBBox.height - 8,
                text: leftText,
                textBaseline: 'bottom',
                fontSize: 12,
                // opacity: 0.85,
                fill: '#262626',
                cursor: 'pointer',
              },
              // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
              name: 'left-data-shape',
            });

            if(cols.length > 1) {
              let val2 = nodeInfo.data[cols[1].name]
              if(val2 != null && val2 !== '') {
                val2 += cols[1].unit
              }
              const rightText = cols[1].label + '：' + val2
              group.addShape('text', {
                attrs: {
                  ...textConfig,
                  x: nodeOrigin.x + rectBBox.width - 20,
                  y: nodeOrigin.y + rectBBox.height - 8,
                  text: rightText,
                  textAlign: 'right',
                  textBaseline: 'bottom',
                  fontSize: 12,
                  // opacity: 0.85,
                  fill: '#262626',
                  cursor: 'pointer',
                },
                // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
                name: 'right-data-shape',
              });
            }

          }
        }

        // collapse rect
        if ((cfg.children && cfg.children.length) || (nodeInfo.nodeLevel === 4 && nodeInfo.hasFlow && nodeInfo.flowData == null)) {
          group.addShape('rect', {
            attrs: {
              x: rectConfig.width - 8,
              y: rectBBox.height / 2 -8,
              width: 16,
              height: 16,
              stroke: 'rgba(0, 0, 0, 0.25)',
              cursor: 'pointer',
              fill: '#fff',
            },
            // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
            name: 'collapse-back',
            modelId: id,
          });

          // collpase text
          group.addShape('text', {
            attrs: {
              x: rectConfig.width,
              y: rectBBox.height / 2 + 1,
              textAlign: 'center',
              textBaseline: 'middle',
              text: collapsed ? '+' : '-',
              fontSize: 16,
              cursor: 'pointer',
              fill: 'rgba(0, 0, 0, 0.25)',
            },
            // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
            name: 'collapse-text',
            modelId: id,
          });
        }
        this.drawLinkPoints(cfg, group);
        return rect;
      },
      setState(name, value, item) {
        if (name === 'collapse') {
          const group = item.getContainer();
          const collapseText = group.find((e) => e.get('name') === 'collapse-text');
          if (collapseText) {
            if (!value) {
              collapseText.attr({
                text: '-',
              });
            } else {
              collapseText.attr({
                text: '+',
              });
            }
          }
        } else if (name === 'data-loading') {
          const group = item.getContainer();
          const rectShape = group.find((e) => e.get('name') === 'main-rect-shape');
          const textShapes = group.findAll((e) => (e.get('name') === 'text-data-4-shape' || e.get('name') === 'name-shape'));
          if(value) {
            const rectBBox = rectShape.getBBox();
            if(rectShape) {
              rectShape.attr({
                  // fill: 'rgb(252,252,252)',
                  opacity: 0.7,
                  // radius: 4,
                  cursor: 'wait'
              })
              const textConfig = {
                textAlign: 'center',
                textBaseline: 'middle',
              };
              group.addShape('text', {
                attrs: {
                  ...textConfig,
                  x: rectBBox.width / 2,
                  y: rectBBox.height / 2,
                  text: '读取中...',
                  fontSize: 14,
                  opacity: 0.85,
                  fill: '#000',
                },
                // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
                name: 'data-loading-text-shape',
              });
              if(textShapes && textShapes.length > 0) {
                textShapes.forEach(textShape => {
                  textShape.attr({
                    opacity: 0.7
                  })
                })
              }
            }

          } else {
            const loadingTextShape = group.find((e) => e.get('name') === 'data-loading-text-shape');
            if(rectShape) {
              rectShape.attr({
                opacity: 1,
                cursor: 'default'
              })
            }
            if(loadingTextShape) {
              group.removeChild(loadingTextShape);
            }
            if(textShapes && textShapes.length > 0) {
              textShapes.forEach(textShape => {
                textShape.attr({
                  opacity: 1
                })
              })
            }
          }
        }
      },
      getAnchorPoints() {
        return [
          [0, 0.5],
          [1, 0.5],
        ];
      },
    },
    'rect',
  );

  G6.registerEdge(
    'flow-cubic',
    {
      getControlPoints(cfg) {
        let controlPoints = cfg.controlPoints; // 指定controlPoints
        if (!controlPoints || !controlPoints.length) {
          const { startPoint, endPoint, sourceNode, targetNode } = cfg;
          const { x: startX, y: startY, coefficientX, coefficientY } = sourceNode
            ? sourceNode.getModel()
            : startPoint;
          const { x: endX, y: endY } = targetNode ? targetNode.getModel() : endPoint;
          let curveStart = (endX - startX) * coefficientX;
          let curveEnd = (endY - startY) * coefficientY;
          curveStart = curveStart > 40 ? 40 : curveStart;
          curveEnd = curveEnd < -30 ? curveEnd : -30;
          controlPoints = [
            { x: startPoint.x + curveStart, y: startPoint.y },
            { x: endPoint.x + curveEnd, y: endPoint.y },
          ];
        }
        return controlPoints;
      },
      getPath(points) {
        const path = [];
        path.push(['M', points[0].x, points[0].y]);
        path.push([
          'C',
          points[1].x,
          points[1].y,
          points[2].x,
          points[2].y,
          points[3].x,
          points[3].y,
        ]);
        return path;
      },
    },
    'single-line',
  );
}
