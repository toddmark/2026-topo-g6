<template>
  <!-- <hite-dialog
    title="风暴播放"
    :visible.sync="dialogVisible"
    width="1100px"
    @close="dialogVisible = false"
  > -->
  <div v-loading="loading" class="storm-play-container">
    <div class="header-tools">
      <el-tooltip key="save" content="保存" placement="bottom">
        <span @click="clickToolItem('save')" class="tools-item">
          <hite-svg-theme icon="#icon-baocun" />
        </span>
      </el-tooltip>

      <el-divider class="tools-divider" direction="vertical"></el-divider>
      <!-- 整图放大 -->
      <el-tooltip key="zoomOut" content="放大" placement="bottom">
        <span @click="clickToolItem('zoomOut')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtufangda" />
        </span>
      </el-tooltip>
      <!-- 整图缩小 -->
      <el-tooltip key="zoomIn" content="缩小" placement="bottom">
        <span @click="clickToolItem('zoomIn')" class="tools-item">
          <hite-svg-theme icon="#icon-zhengtusuoxiao" />
        </span>
      </el-tooltip>
      <!-- 自适应 -->
      <el-tooltip key="adjust" content="自适应" placement="bottom">
        <span @click="clickToolItem('adjust')" class="tools-item">
          <hite-svg-theme icon="#icon-zishiying" />
        </span>
      </el-tooltip>
      <!-- 还原 -->
      <el-tooltip key="restore" content="实际大小" placement="bottom">
        <span @click="clickToolItem('restore')" class="tools-item">
          <hite-svg-theme icon="#icon-huanyuan" />
        </span>
      </el-tooltip>

      <!-- 对齐方式 -->
      <el-tooltip key="alignType" content="布局方式" placement="bottom">
        <span class="tools-item">
          <el-popover placement="bottom-start" trigger="click">
            <div class="topo-tools-align-type-style float-left">
              <p @click="changeAlignType(item)" v-for="item in alignOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
            <hite-svg-theme slot="reference" :icon="'#icon-duiqifangshi1'" />

            <div class="topo-tools-align-type-style float-left">
              <p @click="changeLayoutType(item)" v-for="item in layoutOptions">
                <span class="icon">
                  <hite-svg-theme :icon="item.icon || '#icon-yingyan'" />
                </span>
                <span class="label"> {{ item.label }} </span>
              </p>
            </div>
          </el-popover>
        </span>
      </el-tooltip>
    </div>

    <div class="topo-graph">
      <div ref="mountNode" class="mount-node" id="storm-play-topo"></div>
    </div>
    <div class="lineChart-container">
      <div style="height: 220px" ref="chart" />
    </div>
    <!-- <div class="play-control">
      <el-slider class="slider" v-model="sliderValue" :min="0" :max="playlist.length > 0 ? playlist.length - 1 : 1"
        :format-tooltip="formatTooltip">
      </el-slider>
      <div class="play-buttons">
        <i class="button el-icon-caret-left" @click="stepClick('left')"></i>

        <i v-if="timer === null" class="button el-icon-video-play" @click="playStorm"></i>
        <i v-else class="button el-icon-video-pause" @click="pauseStorm"></i>

        <i class="button el-icon-caret-right" @click="stepClick('right')"></i>
      </div>
    </div> -->
    <hite-static-table class="storm-timer-table" ref="table" :value="tableList" :config="tableConfig"
      @sortChange="sortChange">
      <template v-slot:row="data">
        <template v-if="data.column.name === 'connector'">
          <span v-if="data.row.connector">连通</span>
          <span v-else class="exception-text">断开</span>
        </template>
        <template v-if="data.column.name === 'cpu'">
          <span :class="(data.row.cpuException || __isEmptyStrOrNull(data.row.cpu)) && 'exception-text'">{{
            data.row.cpu || "未响应"
          }}</span>
        </template>
        <template v-if="data.column.name === 'inPkt'">
          <span v-if="data.row.portName" :class="(data.row.inPktException || __isEmptyStrOrNull(data.row.inPktException)) && 'exception-text'">{{
            data.row.inPkt || "未响应"
          }}</span>
          <span v-else>--</span>
        </template>
        <template v-if="data.column.name === 'outPkt'">
          <span v-if="data.row.portName" :class="(data.row.outPktException || __isEmptyStrOrNull(data.row.outPktException)) && 'exception-text'">{{
            data.row.outPkt || "未响应"
          }}</span>
          <span v-else>--</span>
        </template>
        <template v-if="data.column.name === 'outDiscard'">
          <span v-if="data.row.portName" :class="(data.row.outDiscardException || __isEmptyStrOrNull(data.row.outDiscardException)) && 'exception-text'">{{
            data.row.outDiscard || "未响应"
          }}</span>
          <span v-else>--</span>
        </template>
        <template v-if="data.column.name === 'inDiscard'">
          <span v-if="data.row.portName" :class="(data.row.inDiscardException || __isEmptyStrOrNull(data.row.inDiscardException)) && 'exception-text'">{{
            data.row.inDiscard || "未响应"
          }}</span>
          <span v-else>--</span>
        </template>
      </template>
    </hite-static-table>
    <GuessStormSource v-if="alarmData" :alarm="alarmData" />
    <ResourcePerformanceView ref="resourcePerformanceView" @refreshTopo="refreshTopo" />

    <position-tooltip
      key="detail-tooltip"
      :show="toolTipInfo.show"
      :x="toolTipInfo.x"
      :y="toolTipInfo.y"
      :offsetX="10"
      :offsetY="10"
    >
      <node-content
        v-if="toolTipInfo.show && toolTipInfo.type === 'node'"
        :data="toolTipInfo.data"
      />
    </position-tooltip>
  </div>
  <!-- </hite-dialog> -->
</template>

<script>
import * as echarts from "echarts";
import G6 from "@antv/g6";
import utils from "@/utils/utils.js";

import stormService from "@/api/monitor/netStormSetting.js";
import resourceService from "@/api/cmdb/resourceService.js";
import alarmService from "@/api/monitor/alarmService";
import registryTopoNode from "@/app/monitor/topology/g6Assets/topoNode.js";
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js"
import ResourcePerformanceView from "@/app/monitor/topology/childComps/ResourcePerformanceView.vue";
import PositionTooltip from "@/app/components/positionTooltip/index.vue";
import GuessStormSource from "../guessStormSource/index.vue";
import NodeContent from "../nodeContent/index.vue";

import { tooltip } from "./utils";
import { getToolTipInfo } from "./utils/config";
import event from "./mixins/event";
import {
  alignOptions,
  layoutOptions,
  nodeLabelOptions,
  linkLabelOptions,
  layoutWithoutSub,
} from "@/app/monitor/topology/constant.js";
import {
  formatEdgeLabel,
  getAlignType,
} from "@/app/monitor/topology/g6Assets/utils";
import { set } from "lodash";

export default {
  name: "HportalStormAlarmPlay",
  components: { PositionTooltip, GuessStormSource, ResourcePerformanceView, NodeContent },
  mixins: [onSizeChanged, event],
  data() {
    return {
      loading: true,
      // dialogVisible: false,
      graph: null,
      playlist: [],
      sliderValue: 0,
      option: {},
      timer: null,
      tableConfig: {
        selectMode: false,
        height: 590,
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (
            (row.cpuException && column.property === "cpu") ||
            (row.inPktException && column.property === "inPkt") ||
            (row.outPktException && column.property === "outPkt") ||
            (row.outDiscardException && column.property === "outDiscard")
          ) {
            // return { background: "#e52626" };
          }
        },
        columns: [
          { name: "resourceLabel", label: "设备", width: 140, sortable: true },
          { name: "ip", label: "IP", width: 120, sortable: true },
          {
            name: "connector",
            label: "连通状态",
            width: 70,
            sortable: true,
            type: "template",
          },
          {
            name: "cpu",
            type: "template",
            label: "CPU使用率(%)",
            width: 100,
            sortable: true,
            sortMethod: (a, b) => {
              // 处理空值和无效值的情况
              const valueA = a.cpu === '' || a.cpu === null || a.cpu === undefined ? -Infinity : Number(a.cpu);
              const valueB = b.cpu === '' || b.cpu === null || b.cpu === undefined ? -Infinity : Number(b.cpu);

              // 确保无效值排在最后
              if (isNaN(valueA) && isNaN(valueB)) return 0;
              if (isNaN(valueA)) return 1;
              if (isNaN(valueB)) return -1;

              return valueA - valueB;
            },
          },
          { name: "portName", label: "端口", width: 150, sortable: true },
          {
            name: "inPkt",
            type: "template",
            label: "入广播包(pps)",
            width: 100,
            sortable: true,
            sortMethod: (a, b) => {
              // 处理空值和无效值的情况
              const valueA = a.inPkt === '' || a.inPkt === null || a.inPkt === undefined ? -Infinity : Number(a.inPkt);
              const valueB = b.inPkt === '' || b.inPkt === null || b.inPkt === undefined ? -Infinity : Number(b.inPkt);

              // 确保无效值排在最后
              if (isNaN(valueA) && isNaN(valueB)) return 0;
              if (isNaN(valueA)) return 1;
              if (isNaN(valueB)) return -1;

              return valueA - valueB;
            },
          },
          {
            name: "outPkt",
            type: "template",
            label: "出广播包(pps)",
            width: 100,
            sortable: true,
            sortMethod: (a, b) => {
              // 处理空值和无效值的情况
              const valueA = a.outPkt === '' || a.outPkt === null || a.outPkt === undefined ? -Infinity : Number(a.outPkt);
              const valueB = b.outPkt === '' || b.outPkt === null || b.outPkt === undefined ? -Infinity : Number(b.outPkt);

              // 确保无效值排在最后
              if (isNaN(valueA) && isNaN(valueB)) return 0;
              if (isNaN(valueA)) return 1;
              if (isNaN(valueB)) return -1;

              return valueA - valueB;
            },
          },
          {
            name: "outDiscard",
            type: "template",
            label: "出丢包数(pps)",
            width: 100,
            sortable: true,
            sortMethod: (a, b) => {
              // 处理空值和无效值的情况
              const valueA = a.outDiscard === '' || a.outDiscard === null || a.outDiscard === undefined ? -Infinity : Number(a.outDiscard);
              const valueB = b.outDiscard === '' || b.outDiscard === null || b.outDiscard === undefined ? -Infinity : Number(b.outDiscard);

              // 确保无效值排在最后
              if (isNaN(valueA) && isNaN(valueB)) return 0;
              if (isNaN(valueA)) return 1;
              if (isNaN(valueB)) return -1;

              return valueA - valueB;
            },
          },
          {
            name: "inDiscard",
            type: "template",
            label: "入丢包数(pps)",
            width: 100,
            sortable: true,
            sortMethod: (a, b) => {
              // 处理空值和无效值的情况
              const valueA = a.inDiscard === '' || a.inDiscard === null || a.inDiscard === undefined ? -Infinity : Number(a.inDiscard);
              const valueB = b.inDiscard === '' || b.inDiscard === null || b.inDiscard === undefined ? -Infinity : Number(b.inDiscard);

              // 确保无效值排在最后
              if (isNaN(valueA) && isNaN(valueB)) return 0;
              if (isNaN(valueA)) return 1;
              if (isNaN(valueB)) return -1;

              return valueA - valueB;
            },
          },
          { name: "vlan", label: "vlan", width: 60, sortable: true },
        ],
        sort: {},
      },
      tableList: [],
      detectorExpression: null,
      alignOptions,
      layoutOptions,
      layoutType: "",
      alignType: "",
      topoData: { nodes: [], edges: [] },
      topoConfig: {
        translate: [0, 0],
        zoom: 1,
      },
      playStormData: null,
      alarmData: null,
      toolTipInfo: getToolTipInfo(),
    };
  },

  computed: {
    detectorSum() {
      const allDetectors = Object.keys(this.detectorExpression).filter(
        (item) => {
          return item.includes("Enable");
        }
      );

      allDetectors.splice("collectorInPktEnable", 1);
      return allDetectors.length;
    },
  },

  mounted() {
    this.showDialog();
    this.initParams();

    this.$watchSizeChanged(this.$refs.chart, this.refreshSize, 200);
  },

  watch: {
    sliderValue(val) {
      if (val < this.playlist.length) {
        const topoList = this.getCurrentTopoAlarmStorm(this.playlist[val]);
        const cacheConnector = {};
        this.tableList = this.playlist[val].stormDataList.filter((item) => {
          let isExcept = false;
          if (!item.connector) {
            isExcept = true;
          }
          if (
            item.cpuException ||
            item.inDiscardException ||
            item.inPktException ||
            item.outDiscardException ||
            item.outPktException
          ) {
            isExcept = true;
          }

          // 缓存第一个命中的端口号，其他的断开端口后续通过缓存判断过滤掉
          if (item.connector === false) {
            if (!cacheConnector[item.ip]) {
              cacheConnector[item.ip] = item.portName;
            }
          }
          return isExcept;
        });

        this.tableList = this.tableList.filter(item => {
          return cacheConnector[item.ip] === item.portName || !cacheConnector[item.ip];
        })

        this.tableList = this.tableList.map(item => ({
          ...item,
          portName: item.connector === false ? '--' : item.portName,
        }))

        topoList.forEach((item, index) => {
          const node = this.graph.findById(item.id);
          let update = true;

          const model = node?.getModel();
          if(model && model.stormAlarmCount === item.alarmCount) {
            update = false;
          }

          if (node && update) {
            node.update({
              stormAlarmCount: item.alarmCount,
              detectorSum: this.detectorSum,
              stormConnector: item.connector,
              stormAlarmInfo: item,
            });
          }
        });
      }
    },
    $$theme: {
      handler(val) {
        this.initEcharts(this.playStormData);
      },
    },
  },

  beforeDestroy() {
    if (this.graph) {
      this.graph.destroy();
      this.graph = null;
    }

    if (this.myChart) {
      this.myChart.dispose();
      this.myChart = null;
    }
  },

  methods: {
    initParams() {
      const { path, params } = this.$route;
      alarmService.getAlarm(params.id).then((res) => {
        const { detectorExpression, alarmLabel } = res.data;
        this.alarmData = res.data;
        this.detectorExpression = detectorExpression;
        this.$setVisitedView({
          path,
          subTitle: alarmLabel,
        });

      });
    },

    getTopoData(fn) {
      const { path, params } = this.$route;
      return new Promise((resolve, reject) => {
        alarmService.getTopologyData(Number(params.id)).then((res) => {
          if (res.data && res.data.topology) {
            resolve(res.data.topology);
          } else {
            reject("拓扑数据丢失！");
          }
        });
      });
    },

    changeLayoutType(item) {
      this.layoutType = item.value;
      this.clickToolItem("layoutType");
    },
    changeAlignType(item) {
      this.alignType = item.value;
      this.clickToolItem("alignType");
    },
    clickToolItem(type) {
      switch (type) {
        case "save":
          const { path, params } = this.$route;
          const saveData = this.graph.save();
          alarmService
            .stormSaveTopology({
              alarmId: Number(params.id),
              topology: { ...this.topoConfig, nodes: saveData.nodes },
            })
            .then((res) => {
              if(res.status === 200) {
                this.$message({
                  message: '保存成功',
                  type: 'success'
                });
              } else {
                this.$errorTip(res.message)
              }
            });
          break;
        case "zoomOut":
          const { x: outX, y: outY } = this.graph.getGraphCenterPoint();
          this.graph.zoom(1.1, { x: outX, y: outY });
          break;
        case "zoomIn":
          const { x: inX, y: inY } = this.graph.getGraphCenterPoint();
          this.graph.zoom(0.9, { x: inX, y: inY });
          break;
        case "restore":
          this.graph.zoomTo(1);
          this.graph.fitCenter();
          break;
        case "adjust":
          this.graph.fitView(20);
          break;
        case "fullscreen":
          document.getElementById("storm-play-topo").requestFullscreen();
        case "layoutType":
          const renderData = this.graph.save();
          let layoutConfig = {
            // label: "同心圆",
            concentric: {
              type: "concentric",
              nodeSize: 100, // 可选
              sortBy: "x",
              preventOverlap: true, // 可选，必须配合 nodeSize
              strictRadial: false, // 可选
              workerEnabled: true,
            },
            // label: "辐射",
            radial: {
              type: "radial",
              nodeSize: 50,
              nodeSpacing: 100,
              unitRadius: 300,
              linkDistance: 300,
              preventOverlap: true, // 可选，必须配合 nodeSize
              strictRadial: false, // 可选
              workerEnabled: true,
            },
            // label: "环形",
            circular: {
              type: "circular",
              radius: this.topoData.nodes.length * 10 + 100,
            },
            // label: "树形",
            dagre: {
              type: "dagre",
              rankdir: "TB",
              // type: 'circular',
              // startRadius: 100, // 可选
              // endRadius: 1000, // 可选
              // divisions: 50, // 可选
              // ordering: 'degree', // 可选
              // angleRatio: 100, // 可选
            },
            // label: "网格",
            grid: {
              // center: [0, 0],
              type: "grid",
              begin: [0, 0],
              nodeSize: 150,
              preventOverlap: true,
              preventOverlapPadding: 600,
            },
            // label: "弹力",
            force: {
              type: "forceAtlas2",
              preventOverlap: true,
              kr: 500,
              kg: 1,
            },
            // "force2": {
            //   type: 'force2',
            //   linkDistance: 150,
            //   nodeStrength: 100,
            //   edgeStrength: 1,
            //   preventOverlap: true,
            //   nodeSize: 600,
            //   animate: true,
            //   gravity: 100
            // },
            // "forceAtlas2": {
            //   type: 'forceAtlas2',
            // },
            // "gForce": {
            //   type: 'forceAtlas2',
            // },
            // "mds": {
            //   type: 'mds',
            // },
            // "mds": {
            //   type: 'mds',
            //   linkDistance: 200
            // },
            // "fruchterman": {
            //   type: 'fruchterman',
            //   gravity: 1,
            //   speed: 10,
            //   gpuEnabled: true
            // },
          };
          //
          if (renderData.nodes.length > 200) {
            this.changeLoading(true, "拓扑布局中...");
          }
          // console.log("🚀 ~ emitToolsClick ~ renderData:", renderData)

          const selectedNodes = this.graph.findAllByState("node", "selected");
          if (
            selectedNodes.length > 1 &&
            !layoutWithoutSub.includes(this.layoutType)
          ) {
            const layoutItem = layoutConfig[this.layoutType];

            const subgraphLayout = new G6.Layout[layoutItem.type](layoutItem);

            subgraphLayout.init({
              nodes: selectedNodes
                .filter((item) => !item.getModel().config.isLock)
                .map((item) => item.getModel()),
              // edges: selectedEdges,
            });

            // 执行布局
            subgraphLayout.execute();

            // 图实例根据数据更新节点位置
            this.graph.positionsAnimate();
            return;
          }

          if (layoutWithoutSub.includes(this.layoutType)) {
            // !布局树形特殊处理 http://192.168.7.24:8585/browse/NMS2-2017
            if (!layoutConfig[this.layoutType]) {
              layoutConfig = { type: this.layoutType };
              this.graph.updateLayout(layoutConfig);
            } else {
              this.graph.updateLayout(layoutConfig[this.layoutType]);
            }

            // this.graph.positionsAnimate();
            setTimeout(() => {
              this.graph.fitView(20);
            }, 0);
          } else {
            const subgraphLayout = new G6.Layout[
              layoutConfig[this.layoutType].type
            ](layoutConfig[this.layoutType]);
            const lockedCombos = renderData.combos
              .filter((item) => item.config.isLock)
              .map((item) => item.id);

            const renderDataNodes = renderData.nodes.filter(
              (item) =>
                !item.config.isLock &&
                (item.comboId ? !lockedCombos.includes(item.comboId) : true)
            );

            subgraphLayout.init({
              nodes: renderDataNodes,
              combos: renderData.combos.filter((item) => !item.config.isLock),
              // edges: renderData.edges,
            });

            // 执行布局
            subgraphLayout.execute();

            // 图实例根据数据更新节点位置
            this.graph.positionsAnimate();
            setTimeout(() => {
            this.graph.fitView(20);
            this.graph.fitCenter();
            }, 500);
          }

          break;

        case "alignType":
          const nodes = this.graph.findAllByState("node", "selected");
          if (nodes.length < 2) {
            this.$message.warning("请选中至少两个节点");
            return;
          }
          const updateNodes = getAlignType(this.alignType, nodes);

          updateNodes.map((item) => {
            this.graph.updateItem(item.node, item.model);
          });

          // this.$nextTick(() => {
          //   // http://192.168.7.24:8585/browse/NMS2-1390?filter=10306
          //   const saveData = this.graph.save();
          //   this.graph.changeData(saveData);
          //   this.sortLayerOrder();
          //   nodes.forEach(item => {
          //     this.graph.setItemState(item, "selected", true);
          //   })
          // });
          break;
      }
    },

    showDialog() {
      this.dialogVisible = !this.dialogVisible;
      if (this.dialogVisible) {
        this.getStormData();
      }
    },

    getStormData(params = {}) {
      const id = this.$route.params.id;
      stormService.playStormAlarmById(id).then((res) => {
        if (res.status === 200) {
          this.playStormData = res.data;
          this.initG6(res.data, params);
          this.sliderValue = 0;
        } else {
          this.$errorTip(res.message);
        }
      });
    },

    async initG6(serverData, params = {}) {
      this.playlist = serverData.stormPlayNodeList;
      if (this.playlist.length === 1) {
        //! 什么是特殊时刻，这就是
        this.playlist = this.playlist.concat(this.playlist);
      }

      // 从规则取数
      let resTopoData;
      try {
        resTopoData = await this.getTopoData();
      } catch (error) {
        this.$errorTip(error);
        this.loading = false;
        return;
      }
      let { zoom, translate, positions, resourceIds } = resTopoData;

      if (params.focus) {
        translate = params.focus;
      }

      if (params.zoom) {
        zoom = params.zoom;
      }

      // 没有位置数据，自己算
      if (!positions && resourceIds) {
        const rectSize = Math.ceil(Math.sqrt(resourceIds.length));

        positions = resourceIds.map((item, index) => {
          const row = Math.floor(index / rectSize);
          const col = (index % rectSize) + 1;
          return {
            resourceId: item,
            x: 125 * col,
            y: 100 * row,
          };
        });
      }

      //用户自己的数据，使用用户自己保存的
      if (!positions && resTopoData.nodes) {
        positions = resTopoData.nodes;
      }

      if (!translate) {
        translate = [resTopoData.canvasX, resTopoData.canvasY];
      }

      const nodeResourceIds = positions.map((item) => ({
        resourceId: item.resourceId,
      }));

      let originNodeData = serverData.deviceList;
      const createdNodes = [];
      let posIndex = 0;
      originNodeData.forEach((item) => {
        let stormNode = positions.filter(
          (posItem) => posItem.resourceId === item.id
        )[0];
        // 老规矩，右上角走起
        const maxRight = Math.max(...positions.map((item) => item.x));
        const minTop = Math.min(...positions.map((item) => item.y));
        if (!stormNode) {
          posIndex += 1;
          stormNode = { resourceId: item.id, x: maxRight + 100 * posIndex, y: minTop };
        }

        let img = this.__getMetaIcon(item.metaClass);
        createdNodes.push({
          id: item.id.toString(),
          resourceId: item.id,
          label: item.ip || item.label,
          ip: item.ip || item.label,
          resourceInfo: item,
          x: stormNode.x,
          y: stormNode.y,
          img,
          width: 50,
          config: {
            nodeLabelType: ["labelName"], // 联动配置：a1
            customLabel: item.label, // 联动配置：a2
            hasDeleted: item.hasDeleted
          },
          alarmCount: 0,
          style: {
            text: {
              color: this.$$theme === 'dark' ? "#fff" : "#000",
            },
          },
        });
      });

      this.topoData.nodes = createdNodes;
      this.topoData.edges = await this.createLink(nodeResourceIds);

      G6.Util.processParallelEdges(this.topoData.edges);

      registryTopoNode({
        ref: this,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
      });

      const findCollectorId = this.playlist[0]?.stormDataList.find(
        (item) => item.server
      )?.resourceId;
      const collectorNode = serverData.deviceList.find((item) => {
        return findCollectorId === item.id || item.id === -1;
      });

      // const allResourceId = [];

      let img = require("@static/images/topo/collector.svg");
      const maxX = Math.max(...this.topoData.nodes.map((item) => item.x));
      const maxY = Math.max(...this.topoData.nodes.map((item) => item.y));

      if (!resTopoData.nodes && collectorNode) {
        // 保存过的不再继续加入
        this.topoData.nodes.push({
          id: collectorNode.id.toString(),
          resourceId: collectorNode.id,
          label: collectorNode.ip || collectorNode.label,
          ip: collectorNode.ip || collectorNode.label,
          x: maxX,
          y: maxY + 10,
          img,
          width: 50,
          server: true,
          config: {
            nodeLabelType: ["labelName"], // 联动配置：a1
            customLabel: collectorNode.label, // 联动配置：a2
          },
          alarmCount: 0,
          style: {
            text: {
              color: this.$$theme === "dark" ? "#fff" : "#000",
            },
          },
        });
      } else {
        const collector = collectorNode
          ? this.topoData.nodes.find(
            (item) => item.id === collectorNode.id.toString()
          )
          : null;
        if (collector) {
          collector.img = img;
          collector.server = true;
        }
      }
      // this.topoData.nodes = serverData.deviceList.map((item) => {
      //   allResourceId.push(item.id);

      //   let img = this.__getMetaIcon(item.metaClass);
      //   let hasDeleted = !item.existResource;
      //   if (findCollectorId === item.id || item.id === -1) {
      //     //这玩意是采集器
      //     img = "/static/images/topo/collector.svg";
      //     hasDeleted = false;
      //   }

      //   return {
      //     id: item.id.toString(),
      //     resourceId: item.id,
      //     label: item.ip || item.label,
      //     ip: item.ip || item.label,
      //     img,
      //     width: 50,
      //     config: {
      //       nodeLabelType: ["labelName"], // 联动配置：a1
      //       hasDeleted,
      //       customLabel: item.label, // 联动配置：a2
      //     },
      //     alarmCount: 0,
      //     style: {
      //       text: {
      //         color: this.$$theme === "dark" ? "#fff" : "#000",
      //       },
      //     },
      //   };
      // });

      if (this.graph) {
        this.graph.destroy();
        this.graph = null;
      }

      const container = this.$refs.mountNode;
      const { width } = container.getBoundingClientRect();

      this.graph = new G6.Graph({
        container: "storm-play-topo",
        width,
        height: 430,
        linkCenter: true,
        defaultNode: {
          type: "topo-node",
        },
        defaultEdge: {
          type: "topo-line",
          labelCfg: { refY: 0 },
          style: {
            lineAppendWidth: 16,
            stroke: "#66bc57",
            lineWidth: 2,
            //   endArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
            //   startArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
          },
          labelCfg: {
            style: {
              fontFamily: "Microsoft YaHei", //  解决残影
            },
          },
        },
        modes: {
          default: [
            "zoom-canvas",
            "drag-canvas",
            "drag-node",
            "brush-select",
            {
              type: "click-select",
              multiple: true,
              trigger: "ctrl",
            },
          ],
        },

        nodeStateStyles: {
          selected: {
            "node-rect-shape": {
              fill: "rgba(0,179,254,0.6)",
              lineWidth: 2,
              radius: 3,
              stroke: "#00B5FF",
            },
            "card-node-rect-key-shape": {
              fill: "rgba(0,179,254,0.6)",
              lineWidth: 2,
              radius: 3,
              stroke: "#00B5FF",
            },
          },
        },
        fitViewPadding: 40,
        plugins: [tooltip()],
      });

      this.graph.data(this.topoData);
      this.graph.render();

      // this.graph.fitView(10);
      this.graph.zoom(zoom || 1);
      this.graph.translate(translate[0] || 0, translate[1] || 0);

      const showAfterFirstTime = (evt) => {
        const { x, y } = this.graph.getClientByPoint(evt.x, evt.y);
        this.toolTipInfo.x = x;
        this.toolTipInfo.y = y;
      };

      const showAtFirstTime = (evt) => {
        const graph = this.graph;

        if (!graph) {
          this.toolTipInfo = getToolTipInfo();
          return;
        }

        const { item } = evt;
        const type = item.getType();
        const { x, y } = this.graph.getClientByPoint(evt.x, evt.y);

        this.toolTipInfo.x = x;
        this.toolTipInfo.y = y;
        this.toolTipInfo.type = type; // node or edge
        this.toolTipInfo.show = true;

        const model = item.getModel();
        const { resourceId } = model;

        let data = null;

        if (type === "node") {
          data = this.playlist[this.sliderValue].stormDataList.find(
            (item) => item.resourceId === resourceId
          );
        }

        this.toolTipInfo.data = data;
      };

      this.initTopoEvent({ showAfterFirstTime, showAtFirstTime });

      this.graph.on("afteranimate", (evt) => {
        this.graph.fitView(20, false, true);
      });

      // 时间轴用echarts timeline控制，这里不需要自动播放了
      // this.playStorm();
      this.loading = false;

      this.initEcharts(serverData);

      // 该方法仅为解决http://192.168.7.24:8585/browse/NMS2-8734
      this.renderFirstLValue();
    },

    refreshTopo() {
      const params = {};

      if (this.topoConfig.zoom) {
        params.zoom = this.topoConfig.zoom;
      }

      if (this.topoConfig.translate) {
        params.focus = this.topoConfig.translate;
      }

      this.getStormData(params);
    },

    openResourcePerformanceDialog(...args) {
      this.$refs.resourcePerformanceView.openDialog(...args);
    },

    initEcharts(serverData) {
      const collectorTime = serverData.stormPlayNodeList.map((item) => {
        return item.collectorTime;
      });
      // init chart
      this.myChart = echarts.init(this.$refs.chart, "hiteTheme");
      this.option = {
        grid: {
          left: 15,    // 左侧距离（百分比或像素值）
          right: 30,    // 右侧距离
          top: 30,       // 顶部距离（像素值）
          bottom: 60,  // 底部距离
          containLabel: true,
        },
        xAxis: {
          type: "category",
          data: collectorTime,
          boundaryGap: false,
          axisLine: {
            lineStyle: {
              color: this.$$theme == "dark" ? "#555B67" : "#DEDEDE",
            },
          },
          axisLabel: {
            show: false,
            color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
            // showMinLabel: true,
            showMaxLabel: true,
            hideOverlap: false,
            // formatter: function (value) {
            //   return utils.timestampToString(value, "HH:mm:ss");
            // },
          },
        },
        yAxis: {
          name: "异常比例",
          nameGap: 10,
          nameTextStyle: { align: "right" },
          type: "value",
          min: 0,
          max: 100,
          interval: 25,
          axisLine: {
            lineStyle: {
              color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
            },
          },
          axisLabel: {
            color: this.$$theme == "dark" ? "#FFFFFF" : "#262626",
            // showMinLabel: true,
            // showMaxLabel: true,
            hideOverlap: false,
            formatter: function (value) {
              return value.toFixed(2) + "%"; // %
            },
          },
        },
        timeline: {
          axisType: "category",
          data: collectorTime,
          left: -4,
          right: -10,
          bottom: 0,
          playInterval: 1000,
          autoPlay: true,
          symbol: "none",
          loop: false,
          label: {
            formatter: function (value) {
              return utils.timestampToString(value, "HH:mm:ss");
            },
          },
        },
        series: [
          {
            data: [],
            type: "line",
            symbolSize: 0,
            width:'10%'
          },
        ],
        tooltip: {
          show: true,
          trigger: "axis",
          formatter: "异常比例：{c}%",
        },
      };


      this.option.series[0].data = serverData.stormPlayNodeList.map((item) => {
        return item.errorRate;
      });
      // this.option.series[0].data = serverData.stormPlayNodeList.map((item) => {
      //   const xaxisList = this.getCurrentTopoAlarmStorm(item);
      //   const sum = xaxisList.reduce((acc, cur) => {
      //     return acc + cur.alarmCount;
      //   }, 0);

      //   return sum;
      // });
      this.option.series[0].symbolSize =
        this.option.series[0].data.length === 1 ? 4 : 0;
      this.myChart.setOption(this.option);

      this.myChart.on('timelinechanged', (params) => {
        this.sliderValue = params.currentIndex;
      });

    },

    refreshSize() {
      this.myChart && this.myChart.resize();
    },

    formatTooltip(val) {
      if (!this.playlist[val]) {
        return val;
      }
      return utils.timestampToString(
        this.playlist[val].collectorTime,
        "YYYY-MM-dd HH:mm:ss"
      );
    },

    playStorm() {
      if (this.timer) {
        this.pauseStorm();
      } else {
        this.timer = setInterval(() => {
          this.sliderValue++;
          if (this.sliderValue === this.playlist.length) {
            this.pauseStorm();
          }
        }, 1000);
      }
    },

    pauseStorm() {
      clearInterval(this.timer);
      this.timer = null;
    },

    stepClick(type) {
      if (type === "left") {
        this.sliderValue -= 1;
      } else {
        this.sliderValue += 1;
      }
      if (this.sliderValue < 0) {
        this.sliderValue = 0;
      }
      if (this.sliderValue > this.playlist.length - 1) {
        this.sliderValue = this.playlist.length - 1;
      }
    },

    getCurrentTopoAlarmStorm(timeObj) {
      // 统计任意时间节点下，当前拓扑中错误数量
      const result = [];
      const portList = {};
      timeObj.stormDataList.map((item) => {
        if (!portList[item.resourceId]) {
          portList[item.resourceId] = [item.portName];
        } else {
          portList[item.resourceId].push(item.portName);
        }
        let alarmCount = 0;
        const keys = [
          "connector",
          "inDiscardException",
          "inPktException",
          "outDiscardException",
          "outPktException",
          "cpuException",
        ];

        keys.forEach((key) => {
          if (key === "connector") {
            if (item[key] === false) {
              alarmCount++;
            }
          } else {
            if (item[key] === true) {
              alarmCount++;
            }
          }
        });

        result.push({
          id: item.resourceId.toString(),
          alarmCount,
          connector: item.connector,
          originItem: item,
          portList: portList[item.resourceId],
        });
      });

      return result;
    },

    sortChange(prop) {
      return false;
      // if (prop) {
      //   this.tableList.sort((a, b) => {
      //     if (prop.column === "resourceLabel") {
      //       const num1 = Number(
      //         a.ip
      //           .split(".")
      //           .map((num) => `000${num}`.slice(-3))
      //           .join("")
      //       );
      //       const num2 = Number(
      //         b.ip
      //           .split(".")
      //           .map((num) => `000${num}`.slice(-3))
      //           .join("")
      //       );
      //       if (prop.order === "asc") {
      //         return num1 - num2;
      //       } else {
      //         return num2 - num1;
      //       }
      //     }

      //     if (prop.order === "asc") {
      //       console.log('asc',);
      //       return Number(a[prop.column]) - Number(b[prop.column]);
      //     } else {
      //       console.log('not asc',);
      //       return Number(b[prop.column]) - Number(a[prop.column]);
      //     }
      //   });
      // }
    },

    createLink(resourceNodes) {
      // const allNodes = this.graph.getNodes();
      // const resourceIds = allNodes
      //   ?.filter((item) => item.getModel().resourceId)
      //   .map((item) => item.getModel().resourceId);

      // const allEdgesResourceIds = this.graph
      //   .getEdges()
      //   ?.filter((item) => item.getModel().resourceId)
      //   .map((item) => item.getModel().resourceId);

      return new Promise((resolve) => {
        //* 根据资源 id 查找资源上的链路
        const resourceIds = resourceNodes.map((item) => item.resourceId);
        resourceService.listResourceLinks(resourceIds).then((res) => {
          const allLinks = res.data.rows;
          let createEdge = [];
          allLinks.forEach((item) => {
            if (
              resourceIds.includes(item.toId) &&
              resourceIds.includes(item.fromId)
            ) {
              // 资源都存在于拓扑图中，就可以划线

              let edge = {
                ...item,
                id: `temp_${item.id}`,
                config: { resourceInfo: null, arrow: "topo-line" },
                source: "",
                target: "",
                label: "",
                resourceClass: item.metaClass,
                resourceId: item.id,
                style: {},
                labelCfg: {
                  style: {
                    fill: this.topoConfig.labelColor,
                  },
                },
                type: "topo-line",
                fromResourceId: item.fromId,
                toResourceId: item.toId,
              };
              const source = resourceNodes.filter(
                (node) => node.resourceId === item.fromId
              )[0];
              const target = resourceNodes.filter(
                (node) => node.resourceId === item.toId
              )[0];
              edge.source = source.resourceId.toString();
              edge.target = target.resourceId.toString();

              createEdge.push(edge);
            }
          });

          resolve(createEdge);
        });

        // const edgesResourceIds = createEdge.map((item) => ({
        //   resourceId: item.resourceId,
        // }));

        // const newEdgeId = edgesResourceIds.map((item) => item.resourceId);

        // // 获取资源当前最大告警
        // // alarmService.getMaxLevel(newEdgeId).then((res) => {
        // //   console.log("🚀 ~ alarmService.getMaxLevel ~ res:", res);
        // //   createEdge = createEdge.map((item) => {
        // //     item.alarmLevel = 123;
        // //     return item;
        // //   });
        // // });

        // if (edgesResourceIds.length === 0) {
        //   return;
        // }
        // resourceService.topoPeek(edgesResourceIds).then((res) => {
        //   createEdge.forEach((item) => {
        //     const newModel = { ...item };
        //     const resourceInfo =
        //       res.data.filter((dItem) => dItem.id === item.resourceId)[0] || {};
        //     newModel.config.resourceInfo = { ...resourceInfo };
        //     if (resourceInfo.stpStatus) {
        //       newModel.stpStatus = resourceInfo.stpStatus;
        //     }

        //     // 默认链路名称处理
        //     newModel.config.linkLabelType = this.topoConfig.linkLabelType;
        //     newModel.label = formatEdgeLabel(newModel);

        //     this.graph.addItem("edge", newModel);
        //   });
        //   this.graph.emit("aftercreateedge");
        // });
      });
    },
    renderFirstLValue() {
      const topoList = this.getCurrentTopoAlarmStorm(this.playlist[0]);
      const cacheConnector = {};
      this.tableList = this.playlist[0].stormDataList.filter((item) => {
        let isExcept = false;
        if (!item.connector) {
          isExcept = true;
        }
        if (
          item.cpuException ||
          item.inDiscardException ||
          item.inPktException ||
          item.outDiscardException ||
          item.outPktException
        ) {
          isExcept = true;
        }

        // 缓存第一个命中的端口号，其他的断开端口后续通过缓存判断过滤掉
        if (item.connector === false) {
          if (!cacheConnector[item.ip]) {
            cacheConnector[item.ip] = item.portName;
          }
        }
        return isExcept;
      });

      this.tableList = this.tableList.filter(item => {
        return cacheConnector[item.ip] === item.portName || !cacheConnector[item.ip];
      })

      this.tableList = this.tableList.map(item => ({
        ...item,
        portName: item.connector === false ? '--' : item.portName,
      }))

      topoList.forEach((item, index) => {
        const node = this.graph.findById(item.id);
        let update = true;

        const model = node.getModel();
        if(model.stormAlarmCount === item.alarmCount) {
          update = false;
        }

        if (node && update) {
          node.update({
            stormAlarmCount: item.alarmCount,
            detectorSum: this.detectorSum,
            stormConnector: item.connector,
            stormAlarmInfo: item,
          });
        }
      });
    }
  },
};
</script>

<style lang="scss" scoped>
.topo-graph {
  padding: 4px 4px 0;

  .mount-node {
    background: var(--basic-bg-color);
    text-align: center;
  }
}

.storm-timer-table {
  padding: 0 40px 20px;
  height: auto;
}

.play-control {
  .slider {
    margin: 0px 70px 0 96px;

    ::v-deep {
      .el-slider__runway {
        margin: 13px 0;
      }
    }
  }

  .play-buttons {
    margin-bottom: 10px;
    text-align: center;
    color: var(--basic-font-color);
    font-size: 24px;

    .button {
      cursor: pointer;

      &:hover {
        color: #6cb2fd;
      }
    }
  }
}

.lineChart-container {
  margin: 0 40px;
}

.exception-text {
  color: #e52626;
}

.storm-play-container {
  overflow: auto;
  height: calc(100vh - 140px);
  width: 100%;
  position: relative;
  padding-top: 4px;
}

.header-tools {
  position: relative;
  user-select: none;
  .tools {
    &-item {
      display: inline-block;
      margin-top: 3px;
      margin-left: 2px;
      margin-right: 2px;
      width: 26px;
      height: 26px;
      transition: all 0.2s;
      text-align: center;
      line-height: 26px;

      &:hover {
        cursor: pointer;
        transform: scale(1.5);
      }
    }

    &-divider {
      margin: 0;
      vertical-align: baseline;
      height: 22px;
      background-color: var(--leftside-body-border-color);
    }
  }
}

.topo-tools-align-type-style {
  margin: 2px;

  &.float-left {
    float: left;
  }

  p {
    padding-left: 12px;
    width: 140px;
    height: 34px;
    line-height: 34px;
    color: var(--basic-font-color);
    font-size: 14px;
    cursor: pointer;

    &.active,
    &:hover {
      color: var(--text-color-hover);
      background: var(--text-color-hover20);
    }

    .icon {
      display: inline-block;
      width: 24px;
      height: 24px;
    }

    .label {
      vertical-align: super;
    }
  }

  .node-style {
    padding-top: 5px;
    width: 200px;
    height: 60px;

    .icon {
      width: 70px;
      height: 50px;

      svg {
        width: 100%;
        height: 100%;
      }
    }

    .label {
      position: relative;
      top: -10px;
    }
  }

  .el-cascader-panel {
    .el-cascader-menu {
      .el-cascader-node {
        background-color: var(--basic-bg-color);
      }
    }
  }
}
</style>
<style lang="scss">
.g6-component-tooltip {
  padding: 10px;
  width: 316px;
  background-color: var(--basic-bg-color);
  box-shadow: 2px 2px 10px 0px rgba(0, 0, 0, 0.25);
  border-radius: 4px 4px 4px 4px;
  border: 1px solid #cdcdcd;

  ul {
    margin: 0;
    padding: 0;

    .tip-item {
      margin: 0;
      margin-top: 5px;
      margin-bottom: 5px;
      padding: 0;
      display: flex;
      // justify-content: space-between;
      font-size: 14px;
      // color: #262626;
      color: var(--basic-font-color);
      position: relative;
      height: 20px;
      justify-content: flex-start;

      .label {
        display: inline-block;
        white-space: pre;
        text-align: right;
        width: 110px;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .value {
        text-align: left;
        margin-left: 10px;
        width: 150px;
        text-overflow: ellipsis;
        white-space: pre;
        text-overflow: ellipsis;
        overflow: hidden;

        .green-value {
          color: #52bc47;
        }

        .red-value {
          color: #ec3f3f;
        }
      }

      .tooltip-loading {
        position: absolute;
        right: 0;
        top: 0;
      }
    }

    .el-progress-bar__innerText {
      // color: var(--basic-font-color);
      color: #000;
    }
  }
}
</style>
