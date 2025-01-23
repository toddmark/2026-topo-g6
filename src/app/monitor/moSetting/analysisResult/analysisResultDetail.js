import analysisResultService from '@/api/monitor/analysisResultService.js';
import utils from '@/utils/utils.js'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import { reportLevelColor } from '@/app/monitor/moSetting/analysisResult/utils/index.js'
import { debounce } from "lodash";
import indicatorTable from './indicatorTable.vue';
import G6 from "@antv/g6";
import { tableMock } from './tablemock';

export default {
  name: 'analysisResultDetail',
  components: {
    resourceMeta,
    resourcePicker,
    indicatorTable
  },
  data() {
    return {
      root: "",
      form: {
        beginTime: null,
        costTime: null,
        endTime: null,
        faPkg: null,
        faPkgId: null,
        faPkgLabel: '',
        id: null,
        items: [],
        label: "",
        level: "HIGH",
        logs: [],
        resourceClass: "",
        resourceId: null,
        source: {},
        sourceId: null,
        sourceLabel: "",
        state: "",
        type: "ALARM",
      },
      selectedTab: "executeLog",
    }
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.form.id = this.$route.params.id
    this.getAnalysisResultDetail()
  },
  methods: {
    getAnalysisResultDetail() {
      analysisResultService.getAnalysisResult(this.form.id).then(res => {
        if(res.status == 200) {
          this.form = res.data
          if(this.form.state === 'SUCCESS') {
            this.selectedTab = 'analysisResult'
          } else {
            this.selectedTab = 'executeLog'
          }
          this.$nextTick(() => {
            this.initG6()
          })
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    goback() {
      this.$backPage({
        to: {
          name: "analysisResult",
        },
        close: true,
      });
    },
    goAlarmDetail() {
      this.$toPage({name: 'alarmDetail', params: {id: this.form.sourceId}})
    },
    formatterTime(time) {
      if (!time) {
        return ''
      }
      return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
    },
    getDefaultResource() {
      return this.__getDefaultResourceLabel(this.form);
    },
    handleTabClick() {

    },
    getExecStatusColor(status) {
      if (status == "WAITING") {
        return { color: "#67C8FF" }
      } else if (status == "RUNNING") {
        return { color: "#FFF84F" }
      } else if (status == "SUCCESS") {
        return { color: "#59E443" }
      } else if (status == "FAILED") {
        return { color: "#E46043" }
      }
    },
    initG6() {
      // mocked data
      // const mockData = {
      //   id: 'g1',
      //   name: '分析器名称，一个很长很长很长的分析器',
      //   count: 123456,
      //   label: '538.90',
      //   status: 'B',
      //   dataType: '1',
      //   children: [
      //     {
      //       id: 'g12',
      //       name: '进程分析',
      //       count: 123456,
      //       label: '338.00',
      //       status: 'R',
      //       dataType: '2',
      //       children: [
      //         {
      //           id: 'g121',
      //           name: '进程计数',
      //           collapsed: false,
      //           count: 123456,
      //           label: '138.00',
      //           status: 'B',
      //           dataType: '3',
      //           children: [
      //             {
      //               id: 'g1211',
      //               name: '50',
      //               count: 123456,
      //               label: '138.00',
      //               status: 'B',
      //               dataType: '4',
      //               children: [],
      //             },
      //           ],
      //         },
      //         {
      //           id: 'g122',
      //           name: 'cpu使用率',
      //           collapsed: false,
      //           count: 123456,
      //           label: '100.00',
      //           status: 'G',
      //           dataType: '3',
      //           children: [
      //             {
      //               id: 'g1221',
      //               name: '5',
      //               count: 123456,
      //               label: '40.00',
      //               status: 'G',
      //               dataType: '4',
      //             }
      //           ],
      //         },
      //       ],
      //     },
      //     {
      //       id: 'g13',
      //       name: '端口分析',
      //       count: 123456,
      //       label: '100.90',
      //       status: 'B',
      //       dataType: '2',
      //       children: [
      //         {
      //           id: 'g131',
      //           name: '端口流量',
      //           count: 123456,
      //           label: '33.90',
      //           status: 'R',
      //           dataType: '3',
      //           children: [{
      //             id: 'g132',
      //             name: '5',
      //             count: 123456,
      //             label: '67.00',
      //             status: 'G',
      //             dataType: '4',
      //             children: [],
      //           }],
      //         },
      //         {
      //           id: 'g133',
      //           name: '入广播包',
      //           count: 123456,
      //           label: '33.90',
      //           status: 'R',
      //           dataType: '3',
      //           children: [{
      //             id: 'g134',
      //             name: '5',
      //             count: 123456,
      //             label: '67.00',
      //             status: 'G',
      //             dataType: '4',
      //             children: [],
      //           }],
      //         }
      //       ],
      //     },
      //     {
      //       id: 'g14',
      //       name: '会话分析',
      //       count: 123456,
      //       label: '100.00',
      //       status: 'G',
      //       dataType: '2',
      //       children: [{
      //         id: 'g141',
      //         name: '会话计数',
      //         count: 123456,
      //         label: '33.90',
      //         status: 'R',
      //         dataType: '3',
      //         children: [{
      //           id: 'g142',
      //           name: '20',
      //           count: 123456,
      //           label: '67.00',
      //           status: 'G',
      //           dataType: '4',
      //           children: [],
      //         }],
      //       }],
      //     },
      //   ],
      // };

      const mockData = this.genG6Data()

      //  组件props
      const props = {
        data: mockData,
        config: {
          padding: [20, 50],
          defaultLevel: 3,
          defaultZoom: 0.8,
          modes: { default: ['zoom-canvas', 'drag-canvas'] },
        },
      };

      const container = this.$refs.g6Container;
      const width = container.scrollWidth;
      const height = container.scrollHeight || 500;

      // 默认配置
      const defaultConfig = {
        width,
        height,
        modes: {
          default: ['zoom-canvas', 'drag-canvas'],
        },
        linkCenter: true,
        fitView: true,
        animate: true,
        defaultNode: {
          type: 'flow-rect',
        },
        defaultEdge: {
          type: 'cubic-horizontal',
          style: {
            stroke: '#CED4D9',
          },
        },
        layout: {
          type: 'indented',
          direction: 'LR',
          dropCap: false,
          indent: 300,
          getHeight: () => {
            return 60;
          },
        },
      };

      // 自定义节点、边
      const registerFn = () => {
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
                x: -rectConfig.width / 2,
                y: -rectConfig.height / 2,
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
              });

              const rectBBox = rect.getBBox();

              // label title
              group.addShape('text', {
                attrs: {
                  ...textConfig,
                  x: 12 + nodeOrigin.x,
                  y: (nodeInfo.nodeLevel === 1 || nodeInfo.nodeLevel === 2 || nodeInfo.nodeLevel === 3)? 0: nodeOrigin.y + 16,
                  text: name.length > 10 ? name.substr(0, 10) + '...' : name,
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
                  text = nodeInfo.value + nodeInfo.unit
                }
                group.addShape('text', {
                  attrs: {
                    ...textConfig,
                    x: nodeOrigin.x + rectBBox.width - 40,
                    y: 0,
                    text: text,
                    fontSize: 12,
                    opacity: 0.85,
                    fill: nodeInfo.type === 'SINGLE'? '#262626': '#39ADFF',
                    cursor: nodeInfo.type === 'SINGLE'? 'default': 'pointer',
                  },
                  // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
                  name: 'data-list-shape',
                });
              }
              if(nodeInfo.nodeLevel === 4 || nodeInfo.nodeLevel === 5) {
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
                  name: 'left-data-shape',
                });

              }

              // collapse rect
              if (cfg.children && cfg.children.length) {
                group.addShape('rect', {
                  attrs: {
                    x: rectConfig.width / 2 - 8,
                    y: -8,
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
                    x: rectConfig.width / 2,
                    y: 1,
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
      };

      registerFn();

      const { data } = props;
      let graph = null;

      const initGraph = (data) => {
        if (!data) {
          return;
        }
        const { onInit, config } = props;
        const tooltip = new G6.Tooltip({
          // offsetX and offsetY include the padding of the parent container
          offsetX: 20,
          offsetY: 30,
          // the types of items that allow the tooltip show up
          // 允许出现 tooltip 的 item 类型
          itemTypes: ['node'],
          // custom the tooltip's content
          // 自定义 tooltip 内容
          getContent: (e) => {
            const outDiv = document.createElement('div');
            //outDiv.style.padding = '0px 0px 20px 0px';
            const nodeName = e.item.getModel().name;
            let formatedNodeName = '';
            for (let i = 0; i < nodeName.length; i++) {
              formatedNodeName = `${formatedNodeName}${nodeName[i]}`;
              if (i !== 0 && i % 20 === 0) formatedNodeName = `${formatedNodeName}<br/>`;
            }
            outDiv.innerHTML = `${formatedNodeName}`;
            return outDiv;
          },
          shouldBegin: (e) => {
            if (e.target.get('name') === 'name-shape') return true;
            return false;
          },
        });
        graph = new G6.TreeGraph({
          container: container,
          ...defaultConfig,
          ...config,
          plugins: [tooltip],
        });
        if (typeof onInit === 'function') {
          onInit(graph);
        }
        graph.data(data);
        graph.render();

        const handleCollapse = (e) => {
          const target = e.target;
          const id = target.get('modelId');
          const item = graph.findById(id);
          const nodeModel = item.getModel();
          nodeModel.collapsed = !nodeModel.collapsed;
          graph.layout();
          graph.setItemState(item, 'collapse', nodeModel.collapsed);
        };
        graph.on('collapse-text:click', (e) => {
          handleCollapse(e);
        });
        graph.on('collapse-back:click', (e) => {
          handleCollapse(e);
        });
      };

      initGraph(data);
    },
    genG6Data() {
      const treeData = {
        id: '1#1',
        name: this.form.faPkgLabel,
        nodeInfo: {
          nodeLevel: 1,
          alarmLevel: this.form.level,
        },
        children: []
      }
      const children = this.recursiveData(this.form.items, 2)
      treeData.children = children
      return treeData
    },
    recursiveData(datas, nodeLevel, params) {
      const res = []
      if(datas && datas.length > 0) {
        for(let i = 0; i < datas.length; i++) {
          const item = datas[i]
          if(nodeLevel === 2) {
            const nodeData = {
              id: nodeLevel + '#' + item.indicator,
              name: item.alias || item.label,
              nodeInfo: {
                nodeLevel: nodeLevel,
                alarmLevel: item.level,
              },
              children: []
            }
            res.push(nodeData)
            if(item.items && item.items.length > 0) {
              nodeData.children = this.recursiveData(item.items, nodeLevel + 1, item)
            }
          } else if(nodeLevel === 3) {
            let collapsed = true
            if(item.instances && item.instances.length > 0 && item.type === 'MULTI' && item.level !== 'NONE') {
              collapsed = false
            }
            const nodeData = {
              id: nodeLevel + '#' + params.indicator + '_' + item.item,
              name: item.label,
              collapsed: collapsed,
              nodeInfo: {
                nodeLevel: nodeLevel,
                alarmLevel: item.level,
                value: item.value,
                unit: item.unit,
                type: item.type,
                instances: item.instances
              },
              children: []
            }
            res.push(nodeData)
            if(item.instances && item.instances.length > 0 && item.type === 'MULTI') {
              nodeData.children = this.recursiveData(item.instances, nodeLevel + 1, {...item, indicator: params.indicator})
            }
          } else if(nodeLevel === 4) {
            if(item.level === params.level) {
              const nodeData = {
                id: nodeLevel + '#' + params.indicator + '_' + params.item + '_' + item.seq,
                name: item.index,
                collapsed: false,
                nodeInfo: {
                  nodeLevel: nodeLevel,
                  alarmLevel: item.level,
                  value: item.value,
                  // instance: item.instance,
                  params: params
                },
                children: []
              }
              res.push(nodeData)
              // if(item.instances && item.instances.length > 0) {
              //   nodeData.children = this.recursiveData(item.instances, nodeLevel + 1, item.level)
              // }

            }
          }
        }
      }
      return res;
    },
    testIndicatorTable() {
      const mockNodeData = tableMock;
      this.$refs.indicatorTable.showTable(mockNodeData);

    }
  },
};
