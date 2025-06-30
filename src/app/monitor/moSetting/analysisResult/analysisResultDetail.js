import analysisResultService from '@/api/monitor/analysisResultService.js';
import utils from '@/utils/utils.js'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
import { registerG6NodeAndEdge} from '@/app/monitor/moSetting/analysisResult/utils/index.js'
import { debounce } from "lodash";
import ResizeObserverUtil, {
  widthOrHeightChangingCondition,
} from "@/utils/resizeObserverUtil.js";
import indicatorTable from './components/indicatorTable.vue';
import countTable from './components/countTable.vue';
import LinkageDialog from './components/LinkageDialog/index.vue';
import Tool from "./components/Tool/index.vue";
import { getLevel3Text } from "./utils/util";
import {
  BASIC_NAME,
  ANALYSIS_RESULT_NAME,
  getDefaultNames,
} from "./utils/config";
import G6 from "@antv/g6";

export default {
  name: 'analysisResultDetail',
  components: {
    resourceMeta,
    resourcePicker,
    indicatorTable,
    countTable,
    Tool,
    LinkageDialog
  },
  data() {
    return {
      root: "",
      observerUtil: new ResizeObserverUtil(),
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
      graph: null,
      selectedTab: "executeLog",
      BASIC_NAME,
      ANALYSIS_RESULT_NAME,
      collapseValue: getDefaultNames(),
      ifShowMinimap: true,
      discoverInfoZoom: false,
      linkageDialogVisible: false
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
  },
  mounted() {
    // 等待请求完成，dom生成
    this.getAnalysisResultDetail()
      .then(() => {
        if (this.$refs.g6Container) {
          this.observerUtil.addResizeListener({
            dom: this.$refs.g6Container,
            handler: this.changeSize,
            condition: widthOrHeightChangingCondition,
            timeout: 300,
          });
        }
      });
  },
  beforeDestroy() {
    this.observerUtil.removeResizeListener();
  },
  methods: {
    changeSize() {
      const container = this.$refs.g6Container;
      const graph = this.graph;

      if (!graph || graph.get("destroyed")) return;

      if (!container || !container.scrollWidth || !container.scrollHeight)
        return;

      graph.changeSize(container.scrollWidth, container.scrollHeight);
    },
    getAnalysisResultDetail() {
      return analysisResultService.getAnalysisResult(this.form.id).then(res => {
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
    getExecStatusColor(status) {
      if (status == "WAITING") {
        return { color: "#30B0C7" }
      } else if (status == "RUNNING") {
        return { color: "#F2AE00" }
      } else if (status == "SUCCESS") {
        return { color: "#52BC47" }
      } else if (status == "FAILED") {
        return { color: "#F84040" }
      }
    },
    initG6() {
      const mockData = this.genG6Data()

      //  组件props
      const props = {
        data: mockData,
        config: {
          padding: [20, 50],
          defaultLevel: 3,
          defaultZoom: 0.8,
        },
      };
      const width = this.$refs.g6Container.scrollWidth;
      const height = this.$refs.g6Container.scrollHeight;

      // 默认配置
      const defaultConfig = {
        width,
        height,
        modes: {
          default: [
            {
              type: "zoom-canvas",
              enableOptimize: true,
            },
            {
              type: "drag-canvas",
              enableOptimize: true,
            }
          ],
        },
        linkCenter: false,
        animate: true,
        enabledStack: true,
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

      //注册发现结果g6的节点和边
      registerG6NodeAndEdge({ vm: this });

      const { data } = props;

      const initGraph = (data) => {
        if (!data) {
          return;
        }
        const { onInit, config } = props;
        const plugins = [];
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
            const model = e.item.getModel();
            const valueText = getLevel3Text({ vm: this, nodeInfo: model.nodeInfo });

            //outDiv.style.padding = '0px 0px 20px 0px';
            const nodeName = model.name;
            let innerHTML = `${nodeName}`;

            if (valueText) {
              innerHTML += ` ${valueText}`;
            }

            outDiv.innerHTML = innerHTML;

            return outDiv;
          },
          shouldBegin: (e) => {
            return ["name-shape", "data-list-text-shape"].includes(
              e.target.get("name")
            );
          },
        });

        plugins.push(tooltip);

        const minimapContainer = this.$refs.minimapDom;
        if (minimapContainer) {
          const minimap = new G6.Minimap({
            size: [200, 150],
            container: minimapContainer,
          });
          plugins.push(minimap);
        }

        const graph = new G6.TreeGraph({
          container: this.$refs.g6Container,
          ...defaultConfig,
          ...config,
          plugins,
        });

        this.graph = graph;

        if (typeof onInit === 'function') {
          onInit(graph);
        }
        graph.data(data);
        console.log('ddd',JSON.stringify(data));
        graph.render();

        // 四周padding
        graph.translate(10, 10);

        const handleCollapse = (e) => {
          const target = e.target;
          const id = target.get('modelId');
          const item = graph.findById(id);
          const nodeModel = item.getModel();
          nodeModel.children = nodeModel.children || [];
          if(nodeModel.nodeInfo && nodeModel.nodeInfo.hasFlow && nodeModel.nodeInfo.flowData == null && nodeModel.nodeInfo.uuid != null) {
            const hasFlag = item.hasState('data-loading')
            if(!hasFlag) {
              graph.setItemState(item, 'data-loading', true);

              analysisResultService.getFlowByUuid(this.form.id, nodeModel.nodeInfo.uuid).then(res => {
                if (res.status === 200) {
                  nodeModel.nodeInfo.flowData = res.data
                  if(nodeModel.nodeInfo.flowData && nodeModel.nodeInfo.flowData.data.length > 0) {
                    for(let i = 0; i < nodeModel.nodeInfo.flowData.data.length; i++) {
                      const nodeItem = nodeModel.nodeInfo.flowData.data[i]
                      const childModel = {
                        id: id + '#' + i,
                        name: nodeItem.ip,
                        collapsed: false,
                        nodeInfo: {
                          nodeLevel: nodeModel.nodeInfo.nodeLevel + 1,
                          alarmLevel: nodeModel.nodeInfo.alarmLevel,
                          columns: nodeModel.nodeInfo.flowColumns,
                          data: nodeItem,
                          params: nodeModel.nodeInfo.params
                        },
                        children: []
                      }
                      nodeModel.children.push(childModel)
                    }
                    nodeModel.collapsed = !nodeModel.collapsed;
                    graph.setItemState(item, 'collapse', nodeModel.collapsed);
                    graph.layout();
                  } else {
                    nodeModel.collapsed = !nodeModel.collapsed;
                    graph.setItemState(item, 'collapse', nodeModel.collapsed);
                    graph.layout();
                  }
                } else {
                  this.$errorTip(res.message)
                }
              }).finally(() => {
                graph.setItemState(item, 'data-loading', false);
              })
            }
          } else {
            nodeModel.collapsed = !nodeModel.collapsed;
            graph.setItemState(item, 'collapse', nodeModel.collapsed);
            graph.layout();
          }
        };
        graph.on('collapse-text:click', (e) => {
          handleCollapse(e);
        });
        graph.on('collapse-back:click', (e) => {
          handleCollapse(e);
        });
        graph.on('data-list-shape:click', (e) => {
          const tableData = e.target.get('tableData')
          const nodeInfo = e.target.get('nodeInfo')
          if(nodeInfo.flow) { // 左右两表格弹框
            this.$refs.linkageDialog.showTable(tableData, nodeInfo);
          } else if(nodeInfo.type === 'COUNT') {
            this.$refs.countTable.showTable(nodeInfo);
          } else {
            this.$refs.indicatorTable.showTable(tableData, nodeInfo);
          }
        });
        graph.on("canvas:dragstart", (evt) => {
          graph.get('canvas').set('localRefresh', false)
        });

        graph.on("canvas:dragend", (evt) => {
          graph.get('canvas').set('localRefresh', true)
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
      // !这 tm 递归用索引还叫递归吗？
      const res = []
      if(datas && datas.length > 0) {
        for(let i = 0; i < datas.length; i++) {
          const item = datas[i]
          if(nodeLevel === 2) {
            const nodeData = {
              id: nodeLevel + '#' + item.indicator + '#' + item.seq + Math.random().toString(16).slice(2),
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
              id: nodeLevel + '#' + params.indicator + '_' + item.item + '#' + item.seq + item.seq + Math.random().toString(16).slice(2),
              name: item.label,
              collapsed: collapsed,
              nodeInfo: {
                nodeLevel: nodeLevel,
                alarmLevel: item.level,
                value: item.value,
                unit: item.unit,
                type: item.type,
                instances: item.instances,
                flowColumns: item.flowColumns,
                item: item.item,
                label: item.label,
                flow: item.flow,
                params: params,
              },
              children: []
            }
            res.push(nodeData)
            if(item.instances && item.instances.length > 0 && item.type === 'MULTI') {
              nodeData.children = this.recursiveData(item.instances, nodeLevel + 1, {...item, indicator: params.indicator})
            }
          } else if(nodeLevel === 4) {
            if(item.level === params.level) { // 取等于上级最高等级的数据渲染
              const nodeData = {
                id: nodeLevel + '#' + params.indicator + '_' + params.item + '_' + item.seq,
                name: item.index,
                collapsed: item.hasFlow && item.flowData != null && item.flowData.data.length > 0? false: true ,
                nodeInfo: {
                  nodeLevel: nodeLevel,
                  alarmLevel: item.level,
                  value: item.value,
                  // instance: item.instance,
                  flowColumns: params.flowColumns,
                  params: params,
                  hasFlow: item.hasFlow,
                  flowData: item.flowData,
                  uuid: item.uuid
                },
                children: []
              }
              res.push(nodeData)
              if(item.hasFlow && item.flowData != null && item.flowData.data.length > 0) {
                nodeData.children = this.recursiveData(item.flowData.data, nodeLevel + 1, {...item, parentId: nodeData.id, flowColumns: params.flowColumns})
              }
            }
          } else if(nodeLevel === 5) {
            const nodeData = {
              id: params.parentId + '#' + i,
              name: item.ip,
              collapsed: false,
              nodeInfo: {
                nodeLevel: nodeLevel,
                alarmLevel: params.level,
                columns: params.flowColumns,
                data: item,
                params: params
              },
              children: []
            }
            res.push(nodeData)
          }
        }
      }
      return res;
    },
    toggleMinimap() {
      this.ifShowMinimap = !this.ifShowMinimap;
    },
    toolClick(params) {
      const { type } = params;

      switch (type) {
        case "eagleEye":
          this.toggleMinimap();
          break;
        default:
          break;
      }
    },
    zoom() {
      const { discoverCollapse } = this.$refs;
      const discoverCollapseDom = discoverCollapse.$el;
      this.$zoom({
        zoomDom: discoverCollapseDom,
        cb: ({ zoomTarget }) => {
          zoomTarget.classList.add("hite-collapse");
        },
      });

      this.discoverInfoZoom = true;
      this.showDiscoverColl();
    },
    zoomOut() {
      const { infos: infosDom, discoverCollapse } = this.$refs;
      const discoverCollapseDom = discoverCollapse.$el;
      this.$zoomOut({
        zoomDom: discoverCollapseDom,
        parentDom: infosDom,
      });

      this.discoverInfoZoom = false;
      this.showDiscoverColl();
    },
    showDiscoverColl() {
      const discoverIndex = this.collapseValue.findIndex(
        (name) => this.ANALYSIS_RESULT_NAME === name
      );
      const opening = discoverIndex > -1;

      if (!opening) {
        this.collapseValue.push(this.ANALYSIS_RESULT_NAME);
      }
    },
    clickDiscoverHeader(e) {
      if (this.discoverInfoZoom) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
  },
};
