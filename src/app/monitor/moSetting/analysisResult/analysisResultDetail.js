import trapSettingService from '@/api/monitor/trapSettingService.js';
import resourceService from "@/api/cmdb/resourceService.js";
import utils from '@/utils/utils.js'
import resourceMeta from '@/app/components/meta/resource/index.vue'
import resourcePicker from "@/app/components/resource/picker/index.vue";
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
        id: null,
        label: '',
        alarmId: null,
        alarmLabel: '',
        source: '',
        triggerTime: null,
        endTime: null,
        duration: '',
        status: null
      },
      statusOptions: [{
        label: '成功',
        value: 1
      }, {
        label: '失败',
        value: 2
      }],
      selectedTab: "analysisResult",
      messages: [],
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
      setTimeout(() => {
        this.form = {
          id: 1,
          label: '性能告警分析',
          alarmId: 27789,
          alarmLabel: '192.168.200.13端口丢包率高',
          source: '性能',
          triggerTime: 1735833629000,
          endTime: 1735833629000,
          duration: 7,
          status: 1
        }
        this.messages = [
          {
            "id": 9534,
            "message": "开始网络发现",
            "recordId": 170,
            "time": 1736421282000
          },
          {
            "id": 9535,
            "message": "开始IP扫描",
            "recordId": 170,
            "time": 1736421282000
          },
          {
            "id": 9536,
            "message": "IP扫描:[192.168.200.4, 192.168.200.2] 网段，共发现:2个节点",
            "recordId": 170,
            "time": 1736421283000
          },
          {
            "id": 9537,
            "message": "IP扫描结束，发现2个IP",
            "recordId": 170,
            "time": 1736421283000
          },
          {
            "id": 9538,
            "message": "开始分析资源类型",
            "recordId": 170,
            "time": 1736421283000
          },
          {
            "id": 9539,
            "message": "IP地址:192.168.200.2  :(sysObjectId:1.3.6.1.4.1.31258.17)的资源类型为:3onedata",
            "recordId": 170,
            "time": 1736421287000
          },
          {
            "id": 9540,
            "message": "IP地址:192.168.200.4  :(sysObjectId:1.3.6.1.4.1.248.11.2.1.15)的资源类型为:hirschmann",
            "recordId": 170,
            "time": 1736421287000
          },
          {
            "id": 9541,
            "message": "收集ARP数据开始",
            "recordId": 170,
            "time": 1736421287000
          },
          {
            "id": 9542,
            "message": "192.168.200.2  :获取ARP数据,共67条,耗时2076 ms",
            "recordId": 170,
            "time": 1736421290000
          },
          {
            "id": 9543,
            "message": "192.168.200.4  :获取ARP数据,共0条,耗时2153 ms",
            "recordId": 170,
            "time": 1736421290000
          },
          {
            "id": 9544,
            "message": "收集ARP数据结束",
            "recordId": 170,
            "time": 1736421290000
          },
          {
            "id": 9545,
            "message": "分析资源类型结束",
            "recordId": 170,
            "time": 1736421290000
          },
          {
            "id": 9546,
            "message": "开始对发现的资源获取资源信息",
            "recordId": 170,
            "time": 1736421290000
          },
          {
            "id": 9547,
            "message": "开始执行发现前置程序",
            "recordId": 170,
            "time": 1736421290000
          },
          {
            "id": 9548,
            "message": "192.168.200.4  :获取IP地址表,共1条,耗时92 ms",
            "recordId": 170,
            "time": 1736421290000
          },
          {
            "id": 9549,
            "message": "192.168.200.2  :获取IP地址表,共2条,耗时675 ms",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9550,
            "message": "发现子网：192.168.200.0/24",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9551,
            "message": "共发现1个子网",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9552,
            "message": "开始执行发现中置程序",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9553,
            "message": "192.168.200.2  :获取根桥地址:0022-6f28-d7e0",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9554,
            "message": "192.168.200.4  :获取根桥地址:94:ae:e3:45:a3:e0",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9555,
            "message": "192.168.200.4  :获取部件数据,共2条,耗时113 ms",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9556,
            "message": "192.168.200.4  :获取温度数据,共1条,耗时31 ms",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9557,
            "message": "192.168.200.2  :获取部件数据,共2条,耗时222 ms",
            "recordId": 170,
            "time": 1736421291000
          },
          {
            "id": 9558,
            "message": "192.168.200.2  :获取端口表,共29条,光口表,共2条,耗时297 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9559,
            "message": "192.168.200.2  :获取汇聚端口数据,共0条,耗时22 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9560,
            "message": "192.168.200.4  :获取端口表,共14条,光口表,共2条,耗时476 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9561,
            "message": "192.168.200.2  :获取端口VLAN数据,耗时187 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9562,
            "message": "192.168.200.2  :获取环网数据,共0条,耗时53 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9563,
            "message": "192.168.200.2  :获取STP阻塞口数据,共0条,耗时31 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9564,
            "message": "192.168.200.2  :获取LLDP数据,共计0条,耗时:73 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9565,
            "message": "192.168.200.4  :获取ARP数据,共0条,耗时171 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9566,
            "message": "192.168.200.2  :获取转发表数据,共计64条,耗时:60 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9567,
            "message": "192.168.200.2  :获取数据完成,累计耗时:996 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9568,
            "message": "192.168.200.4  :获取汇聚端口数据,共1条,耗时153 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9569,
            "message": "192.168.200.4  :获取端口VLAN数据,耗时113 ms",
            "recordId": 170,
            "time": 1736421292000
          },
          {
            "id": 9570,
            "message": "192.168.200.4  :获取环网数据,共2条,耗时107 ms",
            "recordId": 170,
            "time": 1736421293000
          },
          {
            "id": 9571,
            "message": "192.168.200.4  :获取STP阻塞口数据,共0条,耗时41 ms",
            "recordId": 170,
            "time": 1736421293000
          },
          {
            "id": 9572,
            "message": "192.168.200.4  :获取LLDP数据,共计0条,耗时:82 ms",
            "recordId": 170,
            "time": 1736421293000
          },
          {
            "id": 9573,
            "message": "192.168.200.4  :获取转发表数据,共计136条,耗时:126 ms",
            "recordId": 170,
            "time": 1736421293000
          },
          {
            "id": 9574,
            "message": "192.168.200.4  :获取数据完成,累计耗时:1550 ms",
            "recordId": 170,
            "time": 1736421293000
          },
          {
            "id": 9575,
            "message": "发现三旺交换机：switch",
            "recordId": 170,
            "time": 1736421294000
          },
          {
            "id": 9576,
            "message": "发现赫思曼交换机：BRS-2",
            "recordId": 170,
            "time": 1736421295000
          },
          {
            "id": 9577,
            "message": "共发现1个赫思曼交换机设备",
            "recordId": 170,
            "time": 1736421295000
          },
          {
            "id": 9578,
            "message": "共发现1个三旺交换机设备",
            "recordId": 170,
            "time": 1736421296000
          },
          {
            "id": 9579,
            "message": "开始执行发现后置程序",
            "recordId": 170,
            "time": 1736421296000
          },
          {
            "id": 9580,
            "message": "发现额外设备：数量:0",
            "recordId": 170,
            "time": 1736421296000
          },
          {
            "id": 9581,
            "message": "发现物理链路：192.168.200.3[1-1 ]-BRS-2[1-1 ]",
            "recordId": 170,
            "time": 1736421296000
          },
          {
            "id": 9582,
            "message": "发现物理链路：BRS-2[1-2 ]-192.168.200.5[1-2 ]",
            "recordId": 170,
            "time": 1736421296000
          },
          {
            "id": 9583,
            "message": "发现物理链路：BRS-2[1-6 ]-192.168.200.6[1-1 ]",
            "recordId": 170,
            "time": 1736421297000
          },
          {
            "id": 9584,
            "message": "发现物理链路：switch[ge1/1]-BRS-2[1-11]",
            "recordId": 170,
            "time": 1736421297000
          },
          {
            "id": 9585,
            "message": "发现物理链路：switch[ge1/2]-BRS-2[1-12]",
            "recordId": 170,
            "time": 1736421297000
          },
          {
            "id": 9586,
            "message": "发现物理链路：BRS-2[1-5 ]-192.168.200.10[6-3 ]",
            "recordId": 170,
            "time": 1736421297000
          },
          {
            "id": 9587,
            "message": "发现6个物理链路",
            "recordId": 170,
            "time": 1736421297000
          },
          {
            "id": 9588,
            "message": "获取资源信息结束",
            "recordId": 170,
            "time": 1736421297000
          },
          {
            "id": 9589,
            "message": "网络发现完成",
            "recordId": 170,
            "time": 1736421297000
          }
        ]
        this.$nextTick(() => {
          this.initG6()
        })
      }, 1000)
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
      this.$toPage({ name: 'alarmDetail', params: { id: this.form.alarmId } })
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
    initG6() {
      // mocked data
      const mockData = {
        id: 'g1',
        name: '分析器名称，一个很长很长很长的分析器',
        count: 123456,
        label: '538.90',
        status: 'B',
        dataType: '1',
        children: [
          {
            id: 'g12',
            name: '进程分析',
            count: 123456,
            label: '338.00',
            status: 'R',
            dataType: '2',
            children: [
              {
                id: 'g121',
                name: '进程计数',
                collapsed: false,
                count: 123456,
                label: '138.00',
                status: 'B',
                dataType: '3',
                children: [
                  {
                    id: 'g1211',
                    name: '50',
                    count: 123456,
                    label: '138.00',
                    status: 'B',
                    dataType: '4',
                    children: [],
                  },
                ],
              },
              {
                id: 'g122',
                name: 'cpu使用率',
                collapsed: false,
                count: 123456,
                label: '100.00',
                status: 'G',
                dataType: '3',
                children: [
                  {
                    id: 'g1221',
                    name: '5',
                    count: 123456,
                    label: '40.00',
                    status: 'G',
                    dataType: '4',
                  }
                ],
              },
            ],
          },
          {
            id: 'g13',
            name: '端口分析',
            count: 123456,
            label: '100.90',
            status: 'B',
            dataType: '2',
            children: [
              {
                id: 'g131',
                name: '端口流量',
                count: 123456,
                label: '33.90',
                status: 'R',
                dataType: '3',
                children: [{
                  id: 'g132',
                  name: '5',
                  count: 123456,
                  label: '67.00',
                  status: 'G',
                  dataType: '4',
                  children: [],
                }],
              },
              {
                id: 'g133',
                name: '入广播包',
                count: 123456,
                label: '33.90',
                status: 'R',
                dataType: '3',
                children: [{
                  id: 'g134',
                  name: '5',
                  count: 123456,
                  label: '67.00',
                  status: 'G',
                  dataType: '4',
                  children: [],
                }],
              }
            ],
          },
          {
            id: 'g14',
            name: '会话分析',
            count: 123456,
            label: '100.00',
            status: 'G',
            dataType: '2',
            children: [{
              id: 'g141',
              name: '会话计数',
              count: 123456,
              label: '33.90',
              status: 'R',
              dataType: '3',
              children: [{
                id: 'g142',
                name: '20',
                count: 123456,
                label: '67.00',
                status: 'G',
                dataType: '4',
                children: [],
              }],
            }],
          },
        ],
      };

      const colors = {
        B: '#5B8FF9',
        R: '#F46649',
        Y: '#EEBC20',
        G: '#5BD8A6',
        DI: '#A7A7A7',
      };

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
                name = '',
                label,
                collapsed,
                status,
                dataType
              } = cfg;

              const grey = '#CED4D9';
              const rectConfig = {
                width: 202,
                height: 60,
                lineWidth: 1,
                fontSize: 12,
                fill: '#fff',
                radius: 4,
                stroke: grey,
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

              const rect = group.addShape('rect', {
                attrs: {
                  x: nodeOrigin.x,
                  y: nodeOrigin.y,
                  ...rectConfig,
                },
              });

              const rectBBox = rect.getBBox();

              // label title
              group.addShape('text', {
                attrs: {
                  ...textConfig,
                  x: 12 + nodeOrigin.x,
                  y: 0,
                  text: name.length > 10 ? name.substr(0, 10) + '...' : name,
                  fontSize: 12,
                  opacity: 0.85,
                  fill: '#000',
                  cursor: 'pointer',
                },
                // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
                name: 'name-shape',
              });
              if (dataType === '4') {
                group.addShape('text', {
                  attrs: {
                    ...textConfig,
                    x: nodeOrigin.x + rectBBox.width - 40,
                    y: 0,
                    text: '详情',
                    fontSize: 12,
                    opacity: 0.85,
                    fill: '#39ADFF',
                    cursor: 'pointer',
                  },
                  // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
                  name: 'name-shape',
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
                  modelId: cfg.id,
                });

                // collpase text
                group.addShape('text', {
                  attrs: {
                    x: rectConfig.width / 2,
                    y: -1,
                    textAlign: 'center',
                    textBaseline: 'middle',
                    text: collapsed ? '+' : '-',
                    fontSize: 16,
                    cursor: 'pointer',
                    fill: 'rgba(0, 0, 0, 0.25)',
                  },
                  // must be assigned in G6 3.3 and later versions. it can be any string you want, but should be unique in a custom item type
                  name: 'collapse-text',
                  modelId: cfg.id,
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
            if (e.target.get('name') === 'name-shape' || e.target.get('name') === 'mask-label-shape') return true;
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

    testIndicatorTable() {
      const mockNodeData = tableMock;
      this.$refs.indicatorTable.showTable(mockNodeData);
    }
  },
};
