<template>
  <div
    class="main-topo-container"
    :class="mode === 'widget' && 'widget'"
    ref="topoContainer"
  >
    <TopoTool
      v-show="mode !== 'widget'"
      ref="topoTool"
      @emitToolsClick="emitToolsClick"
      v-bind="$attrs"
      :topoConfig="config"
      :graph="graph"
      :currentTopoId="currentTopoId"
      :alarmLevel="alarmLevel"
      :loadTopo="loadTopo"
      :isSubnet="isSubnet"
    />
    <!-- !注意，此DOM层级禁止改动，会影响查看态，编辑态。网格，背景色，背景图等功能正常显示 -->
    <vue-ruler-tool
      :content-layout="{ left: -18, top: -18 }"
      :is-scale-revise="false"
      :visible.sync="isEdit"
      :step-length="50"
      :isHotKey="false"
      class="no-ruler"
    >
      <div
        class="topo-graph"
        :style="{
          width: config.width ? config.width + 'px' : '100%',
          height: config.height ? config.height + 'px' : null,
        }"
      >
        <div ref="mountNode" class="mount-node" :id="mountNodeId"></div>
      </div>
    </vue-ruler-tool>
    <div
      v-show="!loadTopo && config.topoAlarm && mode !== 'widget'"
      :class="
        $$hiteConfig.topo.config.topoAlarm.fixed
          ? 'topo-alarm-fixed'
          : 'topo-alarm'
      "
    >
      <TopoAlarm
        ref="topoAlarm"
        :topologyId="currentTopoId"
        :alarmConf="config.alarmConf"
      />
    </div>
    <err-notice ref="errNotice"></err-notice>
    <RightAttrBox
      ref="rightAttrBox"
      @updateNodeInfo="updateNodeInfo"
      :autoConnectEdge="autoConnectEdge"
      :currentTopoId="currentTopoId"
      :graph="graph"
    />

    <!-- 弹窗组件 -->
    <!-- <SyncSetVue ref="syncSetDialog" v-model="syncSet" /> -->
    <!-- <SyncVue
      ref="syncDialog"
      :id="currentTopoId"
      :topoKit="{
        graph: this.graph,
        syncSet: this.syncSet,
        topoConfig: this.config,
      }"
      @add="setDiffCount"
    /> -->
    <BackgroundSetVue
      ref="backgroundSetDialog"
      :value="config.backgroundSet"
      @renderBackgroundImg="renderBackgroundImg"
    />
    <SizeSetVue
      ref="sizeSetDialog"
      :topoConfig="config"
      @renderSizeSet="renderSizeSet"
    />
    <AddPhyNode
      ref="addPhyNode"
      :topoConfig="config"
      :createNode="this.createNode"
      :graph="graph"
    />
    <AddPhyLink ref="addPhyLink" @createLink="createLink" />

    <TopoAlarmConfigVue
      ref="topoAlarmConfig"
      :topologyId="currentTopoId"
      :parent="this"
      :alarmConf="config.alarmConf"
      :alarmLevel="__getTopoAlarmLevel()"
      @updateTopoConfig="(params) => updateTopoConfig('alarmConf', params)"
    />

    <AddResource
      ref="addResource"
      :resource="addResource"
      @addResourceNode="addResourceNode"
      @closeAddResource="closeAddResource"
    />

    <CleanDeletedVue
      ref="cleanDeleted"
      :deletedNodes="deletedNodes"
      @batchDelete="batchDelete"
    />

    <SyncDialog
      v-if="$$hiteConfig.topo.config.toolbar.syncDialog"
      ref="syncDialog"
      :config="{
        syncResourceClass: config.syncResourceClass,
        syncIp: config.syncIp,
      }"
      @updateTopoConfig="
        (params) => updateTopoConfig(['syncResourceClass', 'syncIp'], params)
      "
    />

    <GlobalConfigVue
      v-if="!loadTopo"
      ref="globalConfigDialog"
      :config="config"
      :graph="graph"
      :topoRef="this"
      @updateTopoConfig="updateTopoConfig"
    />
    <LldpViewVue
      v-if="!loadTopo && lldpViewVisible"
      ref="lldpView"
      :topologyId="currentTopoId"
      :topoRef="this"
      :topoConfig="config"
      @close="lldpViewClose"
      @refreshTopo="refreshTopo"
    />
    <IpLocation
      v-if="!loadTopo"
      ref="ipLocation"
      :topoRef="this"
      @searchNode="searchNode"
    />
    <!-- ↓ 右键菜单组件 ↓ -->
    <PingVue v-if="pingConfig && pingConfig.visible" :config="pingConfig" />
    <SnmpConnVue
      v-if="snmpConnConfig && snmpConnConfig.visible"
      :config="snmpConnConfig"
    />
    <SshVue v-show="sshConfig" :config="sshConfig" />
    <SnmpVue v-if="snmpConfig && snmpConfig.visible" :config="snmpConfig" />
    <TelnetVue v-show="telnetConfig" :config="telnetConfig" />
    <OnvifVue v-if="onvifConfig && onvifConfig.visible" :config="onvifConfig" />
    <DownLinkDialog
      v-if="downLinkConfig.visible"
      :id="downLinkConfig.id"
      :model="downLinkConfig.model"
      :topoConfig="config"
      @refreshTopo="refreshTopo"
      @close="handleDownLinkDialogClose"
    ></DownLinkDialog>
    <DeviceControlVue ref="deviceControl" />
    <DeviceRefresh ref="deviceRefresh" />
    <LinkRefresh ref="linkRefresh" />
    <ResourcePerformanceView ref="resourcePerformanceView" />
    <CurrAlarmDialog ref="currAlarmDialog" />

    <!-- ↑ 右键菜单组件 ↑ -->

    <hite-beeper
      type="websocket"
      topics="topology_alarm"
      @beep="listenWebsocket"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_indicator"
      @beep="listenWebsocket"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_line_stp_status_change"
      @beep="listenLineDashStyle"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_line_working_state_change"
      @beep="listenLineColorStyle"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_element_add"
      @beep="socketGraphChange"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_element_delete"
      @beep="socketGraphChange"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_line_add"
      @beep="socketGraphChange"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_line_delete"
      @beep="socketGraphChange"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_resource_working_state_change"
      @beep="listenNodeState"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="storm_topology_change"
      @beep="socketGraphChange"
    ></hite-beeper>
  </div>
</template>

<script>
import G6 from "@antv/g6";

// 组件
import VueRulerTool from "vue-ruler-tool";

import AddPhyNode from "../childComps/AddPhyNode.vue";
import AddPhyLink from "../childComps/AddPhyLink.vue";
import TopoTool from "../childComps/TopoTool.vue";
import RightAttrBox from "../rightAttrBox/index.vue";
import TopoAlarm from "../childComps/TopoAlarm.vue";
import TopoAlarmConfigVue from "../childComps/TopoAlarmConfig.vue";
import AddResource from "../childComps/AddResource.vue";

// !abandon
// import SyncSetVue from "../childComps/sync/config.vue";
// import SyncVue from "../childComps/sync/sync.vue";
import BackgroundSetVue from "../childComps/backgroundSet/index.vue";
import SizeSetVue from "../childComps/setSize.vue";
import DownLinkDialog from "../childComps/DownLinkDialog/index.vue";
import IpLocation from "../childComps/IpLocation.vue";

import CleanDeletedVue from "../childComps/CleanDeleted.vue";
import SyncDialog from "../childComps/SyncDialog.vue";
import ResourcePerformanceView from "../childComps/ResourcePerformanceView.vue";
import GlobalConfigVue from "../childComps/GlobalConfig.vue";
import LldpViewVue from "@/app/components/lldpView/index.vue";
import errNotice from "@/app/home/components/err-notice/index.vue";
import DeviceControlVue from "@/app/components/DeviceControl/index.vue";
import DeviceRefresh from "../childComps/deviceRefresh/index.vue";
import LinkRefresh from "../childComps/linkRefresh/index.vue";

import CurrAlarmDialog from "../childComps/CurrAlarmDialog.vue";

import PingVue from "@/app/components/protocols/ping/index.vue";
import SnmpConnVue from "@/app/components/protocols/snmpConn/index.vue";
import SshVue from "@/app/components/protocols/ssh/index.vue";
import SnmpVue from "@/app/components/protocols/snmp/index.vue";
import TelnetVue from "@/app/components/protocols/telnet/index.vue";
import OnvifVue from "@/app/components/protocols/onvif/index.vue";

// 工具
import ResizeObserverUtil from "@/utils/resizeObserverUtil.js";
import registryTopoNode from "../g6Assets/topoNode";
import registryTopoNodeCard from "../g6Assets/topoNodeCard";
import registryTopoCombo from "../g6Assets/topoCombo";
import registryTopoEdge from "../g6Assets/topoEdge";
import tooltip from "../g6Assets/tooltip";

import {
  nodesToG6,
  nodesToServer,
  edgesToG6,
  edgesToServer,
  combosToServer,
  combosToG6,
  isFloatImgById,
  isVirtualNode,
  Grid,
  formatEdgeLabel,
  isWholeNetTopo,
  renderHull,
  executeAnimation,
} from "../g6Assets/utils";

// mixins
import emitToolsClick from "./mixins/toolEvent";
import topoEvent from "./mixins/topoEvent";
import contextmenu from "./mixins/contextmenu/index";
import {
  getTopology,
  topologySave,
  countDiff,
  getLineListByResourceId,
  alarmStatistic,
  getTopologyAlarmConf,
} from "@/api/topology";

import resourceService from "@/api/cmdb/resourceService";
import alarmService from "@/api/monitor/alarmService";

import { linkLabelOptions, nodeLabelOptions } from "../constant";
import {
  getOnvifConfig,
  getPingConfig,
  getSnmpConfig,
  getSnmpConnConfig,
  getSSHConfig,
  getTelnetConfig,
} from "@/app/components/protocols/utils/config";
import { throttle } from "lodash";

const originConfigInit = {
  canvasX: 0,
  canvasY: 0,
  zoom: 1,
  backgroundSet: {
    usePureColor: false,
    color: "#eee",
    bgImg: "",
    floatImg: { img: "" },
    bgStyle: "",
  },
  labelColor: "#000000",
  lineTextColor: "#000000",
  eagleEye: true,
  topoAlarm: false,
  name: "",
  nodeStyle: "normal" || "card",
  alarmLevel: 0,
  alarmConf: [
    {
      index: "0",
      title: "当前告警",
      alarmLevel: [],
      alarmStatus: "ALARM",
      alarmType: ["perf"],
    },
    {
      index: "1",
      title: "历史告警",
      alarmLevel: [],
      alarmStatus: "RECOVER",
      alarmType: ["perf"],
    },
    {
      index: "2",
      title: "Trap告警",
      alarmLevel: [],
      alarmStatus: "",
      alarmType: ["trap"],
    },
  ],
};

export default {
  name: "MainTopoIndex",
  mixins: [emitToolsClick, topoEvent, contextmenu],
  props: {
    mode: {
      type: String,
      default: "",
    },
    topologyId: {
      type: Number,
    },
    theme: {
      type: String,
      default: "",
    },
    changeLoading: Function,
    getLeftTree: Function,
  },
  components: {
    TopoTool,
    RightAttrBox,
    TopoAlarm,
    TopoAlarmConfigVue,
    AddResource,
    // SyncSetVue,
    // SyncVue,
    BackgroundSetVue,
    AddPhyNode,
    AddPhyLink,
    VueRulerTool,
    SizeSetVue,
    PingVue,
    SnmpConnVue,
    SshVue,
    SnmpVue,
    TelnetVue,
    OnvifVue,
    CleanDeletedVue,
    DownLinkDialog,
    DeviceControlVue,
    DeviceRefresh,
    LinkRefresh,
    SyncDialog,
    GlobalConfigVue,
    LldpViewVue,
    IpLocation,
    ResourcePerformanceView,
    CurrAlarmDialog,
    errNotice,
  },
  computed: {
    isEdit() {
      if (this.graph?.getCurrentMode().includes("edit")) {
        return true;
      } else {
        return false;
      }
    },
  },
  data() {
    return {
      currentTopoId: null,
      graph: null,
      graphTitle: " 拓扑图",
      editId: null,
      // topo接口数据，没有放在一个对象里，按功能拆分
      config: { ...originConfigInit },
      topoData: { edges: [], combos: [], nodes: [] },
      // syncSet: {
      //   syncAll: false,
      //   syncElement: false,
      //   syncLine: false,
      //   syncRule: [],
      // },
      unSaveChange: false,
      mountNodeId: this.topologyId
        ? `mountNode-${this.topologyId}`
        : "mountNode",
      deleteElementIds: [],
      deleteLineIds: [],
      isDraging: false,
      isHover: false,
      createEdgeId: null,
      pingConfig: getPingConfig(),
      snmpConnConfig: getSnmpConnConfig(),
      sshConfig: getSSHConfig(),
      snmpConfig: getSnmpConfig(),
      telnetConfig: getTelnetConfig(),
      onvifConfig: getOnvifConfig(),
      downLinkConfig: {
        visible: false,
        id: null,
        model: null,
      },
      isSaving: false,
      loadTopo: false,
      resizeObserver: null,
      deletedNodes: [],
      addResource: null,
      alarmLevel: this.__getTopoAlarmLevel(),
      lastSaveData: null,
      lastSaveConfig: null,
      isSubnet: false,
      observerUtil: new ResizeObserverUtil(),
      currentHull: null,
      lldpViewVisible: false,
      updateHullLock: false,
    };
  },

  mounted() {
    this.observerUtil.addResizeListener({
      dom: this.$refs.topoContainer,
      handler: () => this.changeSize(),
    });
    this.initTopo();

    // setTimeout(() => {
    //   const mock = {
    //     topology_alarm: [
    //       {
    //         elementId: 357,
    //         resourceId: 5723,
    //         count: Math.round(Math.random() * 100) + 50,
    //         maxLevel: 4,
    //       },
    //       {
    //         elementId: 411,
    //         resourceId: 382,
    //         count: Math.round(Math.random() * 100) + 50,
    //         maxLevel: 1,
    //       },
    //       {
    //         elementId: 411,
    //         resourceId: 448,
    //         count: Math.round(Math.random() * 100) + 50,
    //         maxLevel: 1,
    //       },
    //     ],
    //     topology_indicator: [
    //       {
    //         elementId: 3,
    //         resourceId: 61,
    //         "link_status.per": 95,
    //       },
    //     ],
    //     topology_line_stp_status_change: [
    //       {
    //         resourceId: 2986,
    //         stpStatus: "xx",
    //       },
    //     ],
    //     topology_line_working_state_change: [
    //       {
    //         resourceId: 2986,
    //         workingState: "offline",
    //       },
    //     ],
    //     storm_topology_change: ["{\"alarmResourceIds\":[6,7,8,9,10,11,107,108,77,78,79,80,81,83,84,539,540,541,542,543]}"],
    //   };
    //   // this.listenWebsocket(mock);
    //   // this.listenLineColorStyle(mock);
    //   // this.listenLineDashStyle(mock);
    //   this.socketGraphChange(mock);
    // }, 4000);

    const isFixed = this.$$hiteConfig.topo.config.topoAlarm.fixed;
    if (!isFixed) {
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const width = entry.target.getBoundingClientRect().width;
          if (this.$refs.topoAlarm) {
            this.$refs.topoAlarm.$el.style.width = width + "px";
          }
        }
      });
      this.resizeObserver.observe(this.$refs.topoTool.$el);
    }

    // try {
    //   document.addEventListener(
    //     "localUpdated",
    //     (event) => {
    //       if (
    //         this.config === null ||
    //         ["#ffffff", "#000000"].includes(this.config.labelColor)
    //       ) {
    //         this.changeLabelColor(
    //           event.value === "light" ? "#000000" : "#ffffff"
    //         );
    //       }
    //     },
    //     false
    //   );
    // } catch (error) {
    //   console.error("error", error);
    // }
  },

  activated() {
    if (!this.graph) {
      this.initTopo();
    }
  },

  beforeDestroy() {
    //! tab 切换会先触发这里，需要再考虑
    //通过重新注册G6空组件的方法，清除G6全局注册的组件
    //这是因为组件注册时将this作为注册方法的全局变量，存放在了注册工厂中，使this得不到释放
    //这些注册的组件一般都放在"../g6Assets/*" , 由this.initG6进行注册

    // !注销带来其他问题，引起其他正在运行的拓扑节点渲染异常(历史偶发，问题可能不存在)
    registryTopoNode({}, true);
    registryTopoNodeCard({}, true);
    registryTopoCombo({}, true);
    registryTopoEdge({}, true);

    if (this.graph) {
      this.graph.destroy();
      this.graph = null;
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    this.observerUtil.removeResizeListener();

    if (this.$refs.topoAlarm) {
      this.$refs.topoAlarm.$el.parentElement.remove();
    }
  },

  updated() {},

  methods: {
    initTopo() {
      this.$emit("isBusy", true);

      try {
        const node = JSON.parse(window.localStorage.getItem("currentTopoNode"));
        if (this.topologyId) {
          this.changeCurrentTopo(this.topologyId);
        } else if (node && node.isLeaf) {
          this.changeCurrentTopo(node.id);
        }
      } catch (error) {
        console.error("error", error);
      }
    },

    async getTopologyData(id, fn) {
      this.loadTopo = true;
      this.graphTitle = "_拓扑图__" + new Date().toLocaleString();
      const { data, status, message } = await getTopology(id);

      if (!data) {
        if (this.changeLoading) {
          this.changeLoading(false);
        }
        this.$refs.errNotice.open("拓扑图已被删除");
        this.$emit("isBusy", false);
        return;
      } else {
        this.$refs.errNotice.close();
      }

      const initConfig = {};
      if (data.config === null) {
        initConfig.topoAlarm = this.$$hiteConfig.topo.config.topoAlarm.show;

        if (this.$$hiteConfig.topo.config.topoAlarm.allAlarm) {
          initConfig.alarmConf = [
            {
              index: "0",
              title: "当前告警",
              alarmLevel: [],
              alarmStatus: "",
              alarmType: [],
            },
          ];
        }
      }

      // 三步合并
      this.config = Object.assign(
        // 原始数据
        { ...originConfigInit },
        // 初始化后数据
        initConfig,
        // 操作数据
        data.config,
        { topoLabel: data.label }
      );

      if (!data.config) {
        // 初始化颜色
        this.config.labelColor =
          this.$$theme === "dark" ? "#ffffff" : "#000000";
      }

      this.config.syncResourceClass = data.syncResourceClass.split(",") || [];
      if (data.syncIp) {
        this.config.syncIp = data.syncIp.split(",") || [];
      }

      const { syncAll, syncElement, syncLine, syncRule, name } = data;
      this.config.name = name;
      if (
        !this.config.nodeLabelType ||
        typeof this.config.nodeLabelType === "string"
      ) {
        this.config.nodeLabelType = [nodeLabelOptions[1].value];
      }
      if (!this.config.linkLabelType) {
        // none port
        this.config.linkLabelType = [];
      }

      if (isWholeNetTopo(this.config.name)) {
        if (
          !this.config.syncResourceClass ||
          this.config.syncResourceClass.length === 0
        ) {
          this.config.syncResourceClass = [
            "network",
            "host",
            "terminal",
            "Link",
          ];
        }
      }
      this.lastSaveConfig = JSON.parse(JSON.stringify(this.config));
      // this.syncSet = {
      //   syncAll,
      //   syncElement,
      //   syncLine,
      //   syncRule,
      // };

      this.graphTitle = data.label + this.graphTitle;

      // 通过resourceId 查找对应的名称
      const nodesResourceIds =
        data.elements.filter((item) => item.resourceId) || [];
      const linksResourceIds =
        data.lines.filter((item) => item.resourceId) || [];

      resourceService
        .topoPeek([...nodesResourceIds, ...linksResourceIds])
        .then((res) => {
          function rewriteObjectForLabelType(object, item) {
            const currentObj = object.find((obj) => obj.resourceId === item.id);
            if (!currentObj) {
              return;
            }

            if (!currentObj.config) {
              currentObj.config = {};
            }

            // !要复写原 currentObj.config,不要产生新的
            currentObj.config.resourceInfo = {
              ...item,
            };

            if (item.workingState) {
              currentObj.workingState = item.workingState;
            }

            if (item.stpStatus) {
              currentObj.stpStatus = item.stpStatus;
            }

            // 如果是默认图片(非用户自定义)，则需要查询上级的图片资源是否更新
            if (!currentObj.config.hasImged) {
              if (item.icon) {
                currentObj.img = item.icon;
              }
            }
          }

          let list = res.data;
          list = this.__washResourceIcon(list);

          const existedResourceIds = [];

          list.forEach((item) => {
            if (item.metaClass === "PhysicalLink") {
              rewriteObjectForLabelType(data.lines, item);
            } else {
              rewriteObjectForLabelType(data.elements, item);
              existedResourceIds.push(item.id);
            }
          });

          // handele delete resource
          data.elements.forEach((element) => {
            let deleted = false;
            if (!isVirtualNode(element)) {
              if (!existedResourceIds.includes(element.resourceId)) {
                // 资源被删除
                if (!element.config) {
                  element.config = {
                    hasDeleted: true,
                  };
                } else {
                  element.config.hasDeleted = true;
                }
              }
            }
          });
        })
        .finally(() => {
          this.topoData.edges = edgesToG6(data.lines, this.config, this.graph, {
            AlarmLevel: this.__getTopoAlarmLevel(),
            theme: this.theme,
            mode: this.mode,
          });
          this.topoData.combos = combosToG6(data.elements, this.config);

          // 超过 300 的节点，强制渲染为无边框模式，因为有边框的界面会非常混乱
          if (data.elements.length > 300) {
            data.elements = data.elements.map((item) => ({
              ...item,
              type: item.type === "node" ? "topo-node" : item.type,
            }));
          }
          this.topoData.nodes = nodesToG6(data.elements, {
            theme: this.$$theme,
          });

          if (this.$refs["topoTool"]) {
            this.$refs["topoTool"].showNodeStyle = data.elements.length < 300;
          }

          if (typeof fn === "function") {
            fn();
          }
          this.initG6();
          this.loadTopo = false;
        });
    },

    initG6() {
      registryTopoNode({
        labelColor: this.config.labelColor,
        alarmLevel: this.config.alarmLevel,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        ref: this,
      });
      registryTopoNodeCard({
        labelColor: this.config.labelColor,
        alarmLevel: this.config.alarmLevel,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        theme: this.$$theme,
        ref: this,
      });
      registryTopoCombo({
        labelColor: this.config.labelColor,
      });
      registryTopoEdge({
        labelColor: this.config.lineTextColor,
        alarmLevel: this.config.alarmLevel,
        ALARMLEVEL: this.__getTopoAlarmLevel(),
        ref: this,
      });

      const grid = new G6.Grid({
        img: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTIwIDBIMVYxSDIwVjBaIiBmaWxsPSIjREZERkRGIiBmaWxsLW9wYWNpdHk9IjAuNSIvPgo8cGF0aCBkPSJNMSAyMEwxIDBMMi4wMjY1NmUtMDYgMEwyLjAyNjU2ZS0wNiAyMEgxWiIgZmlsbD0iI0RGREZERiIgZmlsbC1vcGFjaXR5PSIwLjUiLz4KPC9zdmc+Cg==",
      });
      const minimap = new G6.Minimap({
        size: [200, 150],
        className: "topo-tools-minimap",
      });
      // 为了辅助线生效，必须的处理
      // document.getElementsByClassName("app-main")[0].style.background = "none";

      if (this.graph) {
        this.graph.destroy();
      }

      const dragNodeUpdate = (e, targetItem, self) => {
        const nodeModel = e.item.getModel();
        const combo = this.graph.findById(nodeModel.parentId);
        if (combo) {
          const comboModel = combo.getModel();
          if (comboModel.config.isLock) {
            return false;
          }
        }

        return true;
      };

      const dragNodeShouldEnd = (e, targetItem, self) => {
        try {
          let allowDrop = true;
          const dragModel = this.nowDrag?.getModel();

          if (dragModel) {
            const combo = this.graph.findById(dragModel.parentId);
            if (combo) {
              const comboModel = combo.getModel();
              // 锁定的分组节点不可移动
              if (comboModel.config.isLock) {
                return false;
              }
            }
          }

          if (e.item && dragModel) {
            // 悬浮背景不能拖入分组
            if (isFloatImgById(dragModel.id) && e.item.getType() === "combo") {
              this.$message.error("悬浮背景不能拖入分组!");
              allowDrop = false;
            }

            //

            // const hullMap = graph.getHulls();
            // const hull = hullMap?.["storm-hull"];
            // if (hull) {
            //   const hullResouceIds = hull.members.map(
            //     (item) => item.getModel().resourceId
            //   );

            //   if (
            //     hullResouceIds.includes(dragModel.resourceId) &&
            //     e.item.getType() === "combo"
            //   ) {
            //     this.$message.error("风暴节点不能拖入分组!");
            //     allowDrop = false;
            //   }
            // }

            if (targetItem) {
              const { config } = targetItem.getModel();
              if (config?.isLock || config?.collapsed) {
                allowDrop = false;
              }
            }
          }

          return allowDrop;
        } catch (error) {
          console.error("what happened", error);
        }
      };

      const dragComboShouldUpdate = (e, targetItem, self) => {
        const model = e.item.getModel();
        const { config } = model;
        if (config.isLock) {
          return false;
        } else {
          return true;
        }
        return true;
      };

      const dragComboShouldEnd = (e, targetItem, self) => {
        return false;
      };

      const adjustSize = {
        width: this.config.width
          ? this.config.width
          : this.$refs.topoContainer?.clientWidth,
        height: this.config.height
          ? this.config.height
          : this.mode === "widget"
          ? this.$refs.topoContainer?.clientHeight
          : this.$refs.topoContainer?.clientHeight - 40,
      };

      let plugins = [tooltip({ $$hiteConfig: this.$$hiteConfig }), grid];
      if (this.mode === "widget") {
        // plugins = [];
      } else {
        plugins = plugins.concat(minimap);
      }

      this.graph = new G6.Graph({
        container: this.mountNodeId, // String | HTMLElement，必须，在 Step 1 中创建的容器 id 或容器本身
        width: adjustSize.width, // Number，必须，图的宽度
        height: adjustSize.height, // Number，必须，图的高度

        groupByTypes: false,
        linkCenter: true,
        modes: {
          default: [
            {
              type: "zoom-canvas",
              enableOptimize: this.topoData.nodes.length > 50,
            },
            {
              type: "drag-canvas",
              enableOptimize: this.topoData.nodes.length > 50,
            },
            "brush-select",
            {
              type: "drag-node",
              shouldUpdate: dragNodeUpdate,
              shouldEnd: dragNodeShouldEnd,
            },
            {
              type: "click-select",
              multiple: true,
              trigger: "ctrl",
            },
            // "drag-combo",
            {
              type: "drag-combo",
              shouldUpdate: dragComboShouldUpdate,
              shouldEnd: dragComboShouldEnd,
            },
            // "collapse-expand-combo",
          ],
          editNode: [
            {
              type: "zoom-canvas",
              enableOptimize: this.topoData.nodes.length > 50,
            },
            {
              type: "drag-canvas",
              enableOptimize: this.topoData.nodes.length > 50,
            },
            "brush-select",
            {
              type: "drag-node",
              shouldUpdate: dragNodeUpdate,
              shouldEnd: dragNodeShouldEnd,
            },
            {
              type: "click-select",
              multiple: true,
              trigger: "ctrl",
            },
            // "drag-combo",
            {
              type: "drag-combo",
              shouldUpdate: dragComboShouldUpdate,
              shouldEnd: dragComboShouldEnd,
            },
            // "collapse-expand-combo",
          ],
          editEdge: [
            "drag-canvas",
            "zoom-canvas",
            {
              type: "create-edge",
              trigger: "drag",
              edgeConfig: {
                style: {
                  stroke: "#5dbc50",
                },
              },

              shouldBegin: (e, self) => {
                const { item, target } = e;
                const model = item.getModel();
                const type = item.getType();
                let allowDrag = true;
                // console.log("🚀 ~ initG6 ~ id:", model.id);
                this.createEdgeId = model.id;
                setTimeout(() => {
                  this.graph.getEdges().forEach((item) => {
                    item.toBack();
                  });
                }, 1000);

                // const excludeCondition = ["card-node-rect-bg-shape"].some(
                //   (item) => target?.cfg?.name.includes(item)
                // );
                // if (excludeCondition) {
                //   allowDrop = false;
                // }

                if (isFloatImgById(model.id) || type === "combo") {
                  allowDrag = false;
                }

                return allowDrag;
              },

              shouldEnd: (e, self) => {
                const { target, item } = e;
                const { id } = item.getModel();
                let allowDrop = true;
                const condition = [
                  "combo-",
                  "circle-shape",
                  "node-text-shape",
                ].some((item) => target?.cfg?.name?.includes(item));

                // console.log('item',target?.cfg?.name);
                if (id === this.createEdgeId) {
                  return false;
                }

                if (condition || target?.cfg?.name === undefined) {
                  allowDrop = false;
                }
                if (isFloatImgById(id)) {
                  allowDrop = false;
                }
                return allowDrop;
              },
            },
          ],
          // layout: {
          //   type: "Grid",
          //   unitRadius: 50,
          //   center: [500, 300],
          // },
        },
        defaultNode: {
          type: "topo-node",
        },
        defaultEdge: {
          type: "topo-line",
          labelCfg: { refY: 0 },
          style: {
            lineAppendWidth: 16,
            stroke: "#66bc57",
            lineWidth: 1,
            //   endArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
            //   startArrow: { path: G6.Arrow.triangle(10, 20, 25), d: 0 },
          },
        },
        defaultCombo: {
          type: "topo-combo",
          size: [200, 100], // The minimum size of the Combo
          padding: [30, 20, 20, 20],
          style: {
            stroke: "#548fed",
            fill: "#548fed",
            fillOpacity: 0.3,
          },
          labelCfg: {
            refY: 10,
            refX: 10,
            style: {
              fill: "#eee",
            },
            position: "bottom",
          },
          collapsedSubstituteIcon: {
            show: true,
            img: "ops/api/v1/icon/download/topology_group_default",
            width: 72,
            height: 72,
          },
        },
        comboStateStyles: {
          dragenter: {
            lineWidth: 4,
            stroke: "#FE9797",
          },
          selected: {
            fill: "rgba(0,179,254,0.6)",
            lineWidth: 1,
            radius: 3,
            // stroke: "#00B5FF",
            stroke: "#66bc57",
          },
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

        edgeStateStyles: {
          selected: {
            lineWidth: 4,
            // stroke: "#00B5FF",
            stroke: "#66bc57",
          },
        },

        plugins,
      });

      const graph = this.graph;

      graph.on("afterrender", () => {
        setTimeout(() => {
          this.graph?.getNodes()?.forEach((item) => {
            item.toFront();
          });
          this.graph?.getCombos()?.forEach((item) => {
            item.toBack();
          });
        }, 600);
      });

      this.aftercreateedge();

      // 数据初始化
      graph.data(this.topoData); // 读取 Step 2 中的数据源到图上

      // 保存之后会重新走 initG6 逻辑需要处理编辑态
      if (this.$refs["topoTool"]?.isEdit) {
        this.graph.setMode("editNode");
        // this.graph.changeData();
        Grid.show();
      } else {
        Grid.hide(this.$refs.topoContainer);
      }

      // 画布渲染
      graph.render();

      if (this.config.zoom || this.config.canvasX || this.config.canvasY) {
        graph.zoom(this.config.zoom);
        graph.translate(this.config.canvasX, this.config.canvasY);
      }

      if (this.$refs["topoTool"]) {
        //? 异步获取graph对象
        this.$nextTick(() => {
          this.$refs["topoTool"].getTopoSearchResult();
        });
      }

      this.renderBackgroundImg(this.config.backgroundSet);

      // floatimg
      // if (this.config.backgroundSet.floatImg) {
      //   this.renderFloatImg(this.config.backgroundSet.floatImg);
      // }

      // minimap
      if (this.mode !== "widget") {
        if (typeof this.config.eagleEye === "boolean") {
          const domEagleEye =
            document.getElementsByClassName("topo-tools-minimap")[0];
          if (this.config.eagleEye) {
            domEagleEye.style.display = "block";
          } else {
            domEagleEye.style.display = "none";
          }
        }
      } else {
        if (!this.config.width || !this.config.height) {
          this.graph.fitView(20);
        }
      }

      const readyToSort = [];
      const subnetIds = [];
      this.graph.getNodes()?.forEach((item) => {
        const model = item.getModel();

        //handle lock
        if (model.config.isLock) {
          item.lock();
        }

        // 示意图元层级排序
        if (model.config.nodeLayer) {
          readyToSort.push({ node: item, layer: model.config.nodeLayer });
        }

        // 子图查询统计
        if (model.config.isVirtualNode) {
          const { virtualNode } = model.config;
          if (virtualNode.id) {
            subnetIds.push({ id: virtualNode.id, node: item });
          }
        }
      });

      // 子图查询

      if (subnetIds.length > 0) {
        alarmStatistic(subnetIds.map((item) => item.id)).then((res) => {
          if (res.data?.length > 0) {
            res.data.forEach((item) => {
              if (item.alarmCount?.length > 0) {
                const maxLevel = Math.max(
                  ...item.alarmCount.map((item) => item.level)
                );

                const maxCount = item.alarmCount.filter(
                  (item) => item.level === maxLevel
                )[0];
                const topologyId = item.topologyId;
                subnetIds.forEach((item) => {
                  if (item.id === topologyId) {
                    const model = item.node.getModel();
                    item.node.update({
                      alarmCount: maxCount.count,
                      maxLevel: maxCount.level,
                    });
                  }
                });
              }
            });
          }
        });
      }

      readyToSort.sort((a, b) => {
        return b.layer - a.layer;
      });

      // render minimap
      if (this.config.backgroundSet) {
        const miniMapDom =
          document.getElementsByClassName("topo-tools-minimap")[0];
        const { usePureColor, color } = this.config.backgroundSet;
        if (usePureColor && miniMapDom) {
          miniMapDom.style.backgroundColor = color;
        }
      }

      // mixins
      this.initTopoEvent();
      if (this.changeLoading) {
        this.changeLoading(false);
      }

      this.$emit("isBusy", false);
      this.lastSaveData = this.graph.save();

      alarmService.getTopologyAlarm().then((res) => {
        const combosId = [];
        const resourceIds = res.data;
        const nodesIds = this.graph
          .getNodes()
          .filter((item) => {
            const model = item.getModel();
            if (resourceIds.includes(model.resourceId)) {
              return true;
            }
          })
          .map((item) => {
            const model = item.getModel();
            if (model.parentId > 0) {
              combosId.push(model.parentId);
            }
            return model.id;
          });

        this.currentHull = renderHull(
          this.graph,
          nodesIds,
          combosId,
          this.config
        );
      });

      // render one part offline node to set line color
      // !这种逻辑破坏了从服务端状态渲染图元的逻辑
      const allEdges = this.graph.getEdges();
      allEdges.forEach((item) => {
        const sourceModel = item.getSource().getModel();
        const targetModel = item.getTarget().getModel();
        if (
          sourceModel.workingState === "offline" ||
          targetModel.workingState === "offline"
        ) {
          item.update({
            deviceOff: true,
          });
        } else {
          item.update({
            deviceOff: false,
          });
        }
      });

      //! this is a stupid code, but can't find a better solution.
      setTimeout(() => {
        readyToSort.forEach((item) => {
          item.node.toBack();
        });
      }, 1000);
    },

    save(fn) {
      const topologySaveData = {
        id: this.currentTopoId,
        config: this.config,
        elements: [],
        lines: [],
        // ...this.syncSet,
      };

      if (this.$$hiteConfig.topo.config.topoAlarm.allAlarm) {
        topologySaveData.config.alarmConf = [
          {
            index: "0",
            title: "当前告警",
            alarmLevel: [],
            alarmStatus: "",
            alarmType: [],
          },
        ];
      }

      const nodes = this.graph.getNodes();
      topologySaveData.elements = nodesToServer(nodes);

      //validate same resourid
      const groupByResourceId = Object.groupBy(
        topologySaveData.elements,
        ({ resourceId }) => resourceId
      );
      for (let item in groupByResourceId) {
        if (item && groupByResourceId[item].length > 1) {
          console.error("保存时触发的重复IP", groupByResourceId[item][0].ip);
        }
      }

      const combos = this.graph.getCombos();
      topologySaveData.elements = topologySaveData.elements.concat(
        combosToServer(combos)
      );

      const edges = this.graph.getEdges();
      topologySaveData.lines = edgesToServer(edges);

      const floatImg = this.graph.findById("floatImgNode");
      if (!floatImg) {
        topologySaveData.config.backgroundSet.floatImg = {};
      }

      if (topologySaveData.config.syncResourceClass) {
        topologySaveData.syncResourceClass =
          topologySaveData.config.syncResourceClass.join();
      }

      if (topologySaveData.config.syncIp?.length > 0) {
        topologySaveData.syncIp = topologySaveData.config.syncIp.join();
      }

      let validate = true;
      //!check halo
      topologySaveData.elements.forEach((item) => {
        if (item.config) {
          if (
            item.showHalo &&
            Object.keys(item.config.performance).length === 0
          ) {
            // this.$error(
            //   `节点[${item.config.resourceInfo.ip}]开启光圈且未设置性能指标,请检查`
            // );
            // console.log("item", item);
            const showHaloNode = this.graph.findById(item.id);
            const model = showHaloNode.getModel();
            showHaloNode.update({
              ...model,
              showHalo: false,
            });

            item.showHalo = false;
            // validate = false;
          }
        }
      });

      if (!validate) {
        return;
      }

      topologySaveData.deleteElementIds = this.deleteElementIds.map((item) =>
        parseInt(item)
      );
      topologySaveData.deleteLineIds = new Set(
        this.deleteLineIds.map((item) => parseInt(item))
      ).toJSON();

      this.isSaving = true;
      topologySave(topologySaveData).then((res) => {
        if (this.changeLoading) {
          this.changeLoading(false);
        }
        this.deleteElementIds = [];
        this.deleteLineIds = [];

        if (res.status === 200) {
          this.unSaveChange = false;
          this.getTopologyData(this.currentTopoId, () => {
            this.isSaving = false;
            if (fn) {
              fn();
            } else {
              this.$message.success("保存成功");
            }
          });
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },

    refreshTopo() {
      this.getTopologyData(this.currentTopoId);
    },

    addEdge(value) {
      if (value) {
        this.graph.emit("canvas:click", {});
        this.graph.setMode("editEdge");
      } else {
        this.graph.setMode("editNode");
      }
    },

    async delete() {
      // 查询所有选中的元素
      const nodes = this.graph.findAllByState("node", "selected");
      const edges = this.graph.findAllByState("edge", "selected");
      const combos = this.graph
        .getCombos()
        .filter((item) => item.hasState("selected"));

      let isDelete = false;
      let isValidate = true;
      let validateMsg = "";
      // console.log(
      //   "🚀 ~ delete ~ nodes.length + edges.length + combos.length:",
      //   nodes.length,
      //   edges.length,
      //   combos.length
      // );

      if (nodes.length + edges.length + combos.length === 0) {
        this.$message.error("请先选择元素");
        return;
      }

      const result = await this.$hiteConfirm(
        "是否删除所选节点或链路？",
        "提示",
        {
          type: "warning",
        }
      );
      if (result !== "confirm") {
        return;
      }

      // !requirement changed!
      // nodes.forEach((item) => {
      //   const model = item.getModel();
      //   if (!model.config.isVirtualNode && isWholeNetTopo(this.config.name)) {
      //     isValidate = false;
      //     validateMsg = "全网拓扑图物理资源不可删除!";
      //   }
      // });

      // !requirement changed!
      // edges.forEach((item) => {
      //   const model = item.getModel();
      //   if (!model.config.isVirtualEdge && isWholeNetTopo(this.config.name)) {
      //     isValidate = false;
      //     validateMsg = "全网拓扑图物理资源不可删除!";
      //   }
      // });

      if (!isValidate) {
        this.$message.error(validateMsg);
        return;
      }

      const needToDelete = [];
      nodes.forEach((item) => {
        const model = item.getModel();
        isDelete = true;
        const allNodeEdge = item.getEdges();
        allNodeEdge.map((item) => {
          const model = item.getModel();
          this.deleteLineIds.push(model.id);
        });

        if (!model.id.includes("temp")) {
          this.deleteElementIds.push(model.id);
        }

        needToDelete.push(item);
      });

      edges.forEach((item) => {
        const model = item.getModel();
        isDelete = true;
        if (!model.id.includes("temp")) {
          this.deleteLineIds.push(model.id);
        }
        // this.graph.removeItem(item);
      });

      // !先删除线，再删除点
      needToDelete.forEach((item) => {
        this.graph.removeItem(item);
      });
      // 所有线再移除一遍，防止出现NMS2-5168的问题
      this.deleteLineIds.forEach((lineId) => {
        this.graph.removeItem(lineId);
      });

      combos.forEach((item) => {
        const model = item.getModel();
        isDelete = true;
        this.graph.expandCombo(item);
        this.graph.uncombo(item);
        if (!model.id.includes("temp")) {
          this.deleteElementIds.push(model.id);
        }
      });

      if (isDelete) {
        this.unSaveChange = true;
        this.$message.success("删除成功,请点击【保存】!");
        // this.aftercreateedge();
      }
    },

    batchDelete(val) {
      val.forEach((item) => {
        const node = this.graph.findById(item);
        if (node) {
          const model = node.getModel();
          this.deleteElementIds.push(model.id);
          this.graph.removeItem(node);
        }
      });
    },

    cleanDelete() {
      this.deletedNodes = [];
      this.$refs["cleanDeleted"].dialogVisible = true;
      this.$refs["cleanDeleted"].checkAll = true;
      const deletedNodes = this.graph
        .getNodes()
        .filter((item) => item.getModel().config?.hasDeleted);
      deletedNodes.map((item) => {
        const model = item.getModel();
        this.deletedNodes.push({
          id: model.id,
          ip: model.ip,
          resourceClass: model.resourceClass,
        });
      });
      this.deletedNodes.sort((a, b) => {
        const num1 = Number(
          a.ip
            .split(".")
            .map((num) => `000${num}`.slice(-3))
            .join("")
        );
        const num2 = Number(
          b.ip
            .split(".")
            .map((num) => `000${num}`.slice(-3))
            .join("")
        );
        return num1 - num2;
      });
    },

    globalConfig() {
      this.$refs["globalConfigDialog"].visible = true;
    },

    lldpView() {
      // if (!isWholeNetTopo(this.config.name)) {
      //   this.$refs.errNotice.open("非全网拓扑图没有LLDP视图");
      //   return;
      // }
      this.lldpViewVisible = true;
    },
    lldpViewClose() {
      this.lldpViewVisible = false;
    },
    changeCurrentTopo(id, isSubnet) {
      this.loadTopo = true;
      this.currentTopoId = id;
      // if (this.graph) {
      //   this.graph.destroy();
      // }
      this.isSubnet = isSubnet;
      this.renderTopoTool = false;
      this.$refs["topoTool"].isEdit = false;
      this.$refs["topoTool"].showAddList = false;
      this.$refs["topoTool"].helpVisible = false;
      this.$refs["rightAttrBox"].drawer = false;
      this.deletedNodes = [];
      if (id) {
        this.getTopologyData(id, () => {});
      }
    },

    updateNodeInfo(nodeData) {
      this.unSaveChange = true;
      const item = this.graph.findById(this.editId);
      if (item) {
        const model = item.getModel();
        const { x, y, img, config } = nodeData;
        let newModel = {
          ...model,
          ...nodeData,
        };

        // 悬浮背景的特殊处理
        // if (nodeData.id === "floatImgNode") {
        //   if (nodeData.isLock) {
        //     item.lock();
        //   } else {
        //     item.unlock();
        //   }
        //   this.config.backgroundSet.floatImg = nodeData;
        // }

        if (newModel.resourceId) {
          // console.log("!!!", newModel.resourceId);
        }

        if (nodeData?.type?.includes("node")) {
          if (config.isLock) {
            item.lock();
          } else {
            item.unlock();
          }
        }

        if (
          newModel.id.toString().includes("temp") &&
          item.getType() === "edge"
        ) {
          const currentNodes = this.graph.getNodes();
          const sourceNode = currentNodes.filter(
            (item) => item.getModel().id.toString() === newModel.source
          )[0];
          const targetNode = currentNodes.filter(
            (item) => item.getModel().id.toString() === newModel.target
          )[0];

          newModel.source = sourceNode.getModel().id;
          newModel.target = targetNode.getModel().id;
        }

        this.graph.updateItem(item, newModel);
      }
    },

    // changeLabelColor(val) {
    //   if (!this.graph) {
    //     return;
    //   }
    //   const nodes = this.graph.getNodes();
    //   const edges = this.graph.getEdges();
    //   const combos = this.graph.getCombos();
    //   this.config.labelColor = val;

    //   nodes.forEach((item) => {
    //     item.update({ style: { text: { color: val } } });
    //   });
    //   edges.forEach((item) => {
    //     const model = item.getModel();
    //     const { config } = model;

    //     item.update({
    //       style: {
    //         ...model.style,
    //         text: {
    //           ...model.style?.text?.color,
    //           color: val,
    //         },
    //       },
    //       labelCfg: {
    //         style: {
    //           fill: val,
    //           fontSize: config?.fontSize || 12,
    //           // text: { color: val },
    //         },
    //       },
    //     });
    //   });

    //   combos.forEach((item) => {
    //     const currentStyle = item.getModel().labelCfg;
    //     item.update({
    //       labelCfg: {
    //         ...currentStyle,
    //         style: { fill: val },
    //       },
    //     });
    //   });
    // },

    // renderFloatImg(item) {
    //   const attrbox = this.$refs["rightAttrBox"].$refs;
    //   if (attrbox["floatImgNode"]) {
    //     this.$refs["rightAttrBox"].toggleVisible(false);
    //   }

    //   const { img, label, width, height, x, y, isLock } = item;
    //   const id = "floatImgNode";
    //   let node = this.graph.findById(id);

    //   if (!img) {
    //     if (node) {
    //       this.graph.removeItem(node);
    //     }
    //     return;
    //   }
    //   const imgDom = document.createElement("img");
    //   const src = "ops/api/v1/icon/download/" + img;
    //   imgDom.src = src;
    //   imgDom.onload = () => {
    //     const model = {
    //       id,
    //       type: "topo-node",
    //       x: x || 0,
    //       y: y || 0,
    //       width: width || imgDom.width,
    //       height: height || imgDom.height,
    //       img,
    //       label,
    //       isLock: isLock || false,
    //     };

    //     if (node) {
    //       this.graph.updateItem(node, model);
    //       node.toBack();
    //     } else {
    //       node = this.graph.addItem("node", model);
    //       setTimeout(() => {
    //         this.graph.getEdges().forEach((item) => {
    //           item.toBack();
    //         });
    //         node.toBack();
    //       }, 1000);
    //     }

    //     if (item.isLock) {
    //       node.lock();
    //     } else {
    //       node.unlock();
    //     }

    //     // 更新需要提交的数据
    //     this.config.backgroundSet.floatImg = model;
    //   };
    // },

    renderBackgroundImg(backgroundSet) {
      // console.log("🚀 ~ renderBackgroundImg ~ backgroundSet:", backgroundSet)
      // !该方法的渲染层级逻辑较为繁琐，需要参考DOM节点层级实际情况再修改！注意，层级指的是 dom 节点树。
      // !头都秃了
      if (!this.graph) {
        return;
      }
      if (!backgroundSet) {
        backgroundSet = this.config.backgroundSet;
      } else {
        backgroundSet = { ...this.config.backgroundSet, ...backgroundSet };
        this.config.backgroundSet = backgroundSet;
      }

      const currentMode = this.graph.getCurrentMode();
      const miniMapDom =
        document.getElementsByClassName("topo-tools-minimap")[0];
      const canvas = this.$refs.mountNode.getElementsByTagName("canvas")[0];
      let bgWidth = "100%";
      let bgHeight = "100%";
      if (canvas) {
        bgWidth = canvas.width;
        bgHeight = canvas.height;
      }

      if (currentMode === "default") {
        if (backgroundSet.usePureColor) {
          this.$refs.mountNode.style = `background-color: ${backgroundSet.color};`;
          if (miniMapDom) {
            miniMapDom.style.backgroundColor = backgroundSet.color;
          }
        } else if (backgroundSet.bgImg) {
          const imgUrl = `background-image: url(ops/api/v1/icon/download/${backgroundSet.bgImg});`;
          const { bgStyle, bgImg } = backgroundSet;
          if (bgStyle || bgImg) {
            this.$refs.mountNode.style = imgUrl + bgStyle;
            // const minimapStyle = miniMapDom.getAttribute("style");
            // minimapStyle.style = minimapStyle + imgUrl + bgStyle;
            this.$refs.mountNode.style.width = bgWidth + "px";
            this.$refs.mountNode.style.height = bgHeight + "px";
          }
        } else {
          // !to origin
          const correctDOM = this.$refs.mountNode.firstChild;
          if (correctDOM) {
            correctDOM.style.removeProperty("background-image");
          }
          this.$refs.mountNode.removeAttribute("style");
        }
      } else {
        // 编辑态
        const currentBgStyle = this.$refs.mountNode.getAttribute("style");
        this.$refs.mountNode.style = "";
        const correctDOM = this.$refs.mountNode.firstChild;
        const correctDOMStyle = correctDOM.getAttribute("style");
        if (correctDOM) {
          if (backgroundSet.usePureColor) {
            correctDOM.style.backgroundColor = backgroundSet.color;
            correctDOM.style.removeProperty("background-image");
            miniMapDom.style.backgroundColor = backgroundSet.color;
          } else if (backgroundSet.bgImg) {
            correctDOM.style.backgroundColor = "var(--basic-bg-color)";
            correctDOM.style.backgroundImage = `url(ops/api/v1/icon/download/${backgroundSet.bgImg})`;
            const styleString = correctDOM.getAttribute("style");

            correctDOM.style = styleString + backgroundSet.bgStyle;

            // miniMapDom.style.backgroundImage = `url(ops/api/v1/icon/download/${backgroundSet.bgImg})`;
            // const minimapStyle = miniMapDom.getAttribute("style");
            // miniMapDom.style = minimapStyle + backgroundSet.bgStyle;
          } else if (backgroundSet.bgImg === "") {
            correctDOM.style.backgroundColor = "var(--basic-bg-color)";
            correctDOM.style.removeProperty("background-image");

            miniMapDom.style.backgroundColor = "";
          }
        }
      }
    },

    renderSizeSet(size) {
      this.config.width = size.width;
      this.config.height = size.height;
      this.changeSize();
    },

    listenWebsocket(val) {
      // topology_alarm  告警topic
      // {"elementId":3,"resourceId":3,"count":2}

      // topology_indicator 指标topic
      // {"elementId":3,"resourceId":3,"指标名称":""}

      // @ApiModelProperty("当前告警值") private Integer alarmCount;
      // @ApiModelProperty("当前配置的性能指标值") private String performanceValue;
      if (!val) {
        return;
      }

      if (val.topology_alarm) {
        const allResource = val.topology_alarm?.reduce((acc, cur, i) => {
          acc[cur.resourceId] = { count: cur.count, maxLevel: cur.maxLevel };
          return acc;
        }, {});

        let updateTree = false;
        this.graph?.getNodes()?.forEach((item) => {
          const { resourceId } = item.getModel();
          const condition = Object.keys(allResource).includes(
            resourceId?.toString()
          );

          if (condition) {
            updateTree = true;
            item.update({
              alarmCount: allResource[resourceId].count,
              maxLevel: allResource[resourceId].maxLevel,
            });
          }
        });

        if (updateTree) {
          // 更新子图告警数量
          this.getLeftTree().getCategoryTree();
        }
      }

      if (val.topology_indicator) {
        const allPerformance = val.topology_indicator?.reduce((acc, cur, i) => {
          acc[cur.resourceId] = cur;
          return acc;
        }, {});

        this.graph?.getNodes()?.forEach((item) => {
          const { resourceId, config } = item.getModel();
          const condition = Object.keys(allPerformance).includes(
            resourceId?.toString()
          );
          if (condition) {
            const { performance } = config;
            if (performance) {
              const { type, option } = performance;
              const name = performance.name;
              const val = allPerformance[resourceId][performance.name];
              if (performance.name && val) {
                if (type === "range") {
                  item.update({ performanceValue: val });
                }
                if (type === "options" && Number(option.val) === Number(val)) {
                  item.update({ performanceValue: val });
                }
              }
            }
          }
        });

        this.graph?.getEdges()?.forEach((item) => {
          const { style, resourceId, config } = item.getModel();

          const condition = Object.keys(allPerformance).includes(
            resourceId?.toString()
          );
          if (condition) {
            const { performance } = config;
            const { type, option } = performance;
            let val = Number(allPerformance[resourceId][performance.name]);

            let color = "";
            if (!type || type === "range") {
              const defaultColors = ["#66bc57", "#f1cc3d", "#ec343e"];
              let colorList = [
                defaultColors[0],
                defaultColors[1],
                defaultColors[2],
              ];
              if (config.performance.reverse) {
                colorList = [
                  defaultColors[2],
                  defaultColors[1],
                  defaultColors[0],
                ];
              }

              color = colorList[0];
              if (config.performance.range) {
                const [min, max] = config.performance.range;
                if (val > min && val < max) {
                  color = colorList[1];
                } else if (val >= max) {
                  color = colorList[2];
                }
              }
            }
            if (type === "options" && Number(option?.value) === val) {
              color = option?.color || "#66bc57";
            }

            item.update({
              style: {
                ...style,
                stroke: color,
              },
            });
          }
        });
      }
    },

    listenLineDashStyle(val) {
      if (val.topology_line_stp_status_change) {
        const linesChange = val.topology_line_stp_status_change?.reduce(
          (acc, cur, i) => {
            acc[cur.resourceId] = cur;
            return acc;
          },
          {}
        );
        const linesChangeResourceIds = val.topology_line_stp_status_change.map(
          (item) => item.resourceId
        );

        this.graph?.getEdges()?.forEach((item) => {
          const model = item.getModel();
          if (linesChangeResourceIds.includes(model.resourceId)) {
            // 画布更新
            item.update({
              stpStatus: linesChange[model.resourceId].stpStatus,
            });
          }
        });
      }
    },

    listenLineColorStyle(val) {
      if (val.topology_line_working_state_change) {
        const linesChange = val.topology_line_working_state_change?.reduce(
          (acc, cur, i) => {
            acc[cur.resourceId] = cur;
            return acc;
          },
          {}
        );
        const linesChangeResourceIds =
          val.topology_line_working_state_change.map((item) => item.resourceId);

        this.graph?.getEdges()?.forEach((item) => {
          const model = item.getModel();
          if (linesChangeResourceIds.includes(model.resourceId)) {
            // 画布更新
            item.update({
              workingState: linesChange[model.resourceId].workingState,
            });
          }
        });
      }
    },

    socketGraphChange(val) {
      // console.log("🚀 ~ socketGraphChange ~ val:", val);
      if (val.storm_topology_change) {
        if (this.updateHullLock) {
          return;
        }
        this.updateHullLock = true;
        const stormList = JSON.parse(
          val.storm_topology_change[0]
        ).alarmResourceIds;
        if (stormList.length > 0) {
          const resourceIds = stormList;
          const combosId = [];
          const nodesIds = this.graph
            .getNodes()
            .filter((item) => {
              const model = item.getModel();
              if (resourceIds.includes(model.resourceId)) {
                return true;
              }
            })
            .map((item) => {
              const model = item.getModel();
              if (model.parentId > 0) {
                combosId.push(model.parentId);
              }
              return model.id;
            });

          this.currentHull = renderHull(
            this.graph,
            nodesIds,
            combosId,
            this.config
          );
          this.updateHullLock = false;
        } else {
          if (this.currentHull) {
            this.graph.removeHulls();
          }
          this.updateHullLock = false;
        }
      }
    },

    listenNodeState(val) {
      // val = {
      //   topology_resource_working_state_change: [
      //     { onOffStatusEnum: "OFFLINE", resourceId: 109, time: 1712037810667 },
      //     { onOffStatusEnum: "OFFLINE", resourceId: 92, time: 1712037810711 },
      //     { onOffStatusEnum: "OFFLINE", resourceId: 110, time: 1712037809945 },
      //   ],
      // };

      // console.log("val", val);

      if (val.topology_resource_working_state_change) {
        const nodesChange = val.topology_resource_working_state_change?.reduce(
          (acc, cur, i) => {
            acc[cur.resourceId] = cur;
            return acc;
          },
          {}
        );
        const nodesChangeResourceIds =
          val.topology_resource_working_state_change.map(
            (item) => item.resourceId
          );

        this.graph?.getNodes()?.forEach((item) => {
          const model = item.getModel();
          if (nodesChangeResourceIds.includes(model.resourceId)) {
            // 画布更新
            const { config } = item.getModel();
            if (!config.resourceInfo) {
              config.resourceInfo = {};
            }
            item.update({
              config: {
                ...config,
                resourceInfo: {
                  ...config.resourceInfo,
                  workingState: nodesChange[model.resourceId].onOffStatusEnum,
                },
              },
            });
          }
        });
      }
    },

    // *requirement abandon
    autoConnectEdge(resourceId, nodeId) {
      const currentResource = this.graph
        .getNodes()
        ?.filter((item) => item.getModel().resourceId)
        .reduce((acc, cur, i) => {
          const model = cur.getModel();
          acc[model.resourceId] = model.id;
          return acc;
        }, {});
      getLineListByResourceId({
        resourceId,
      }).then((res) => {
        const trulyLines = res.data;
        trulyLines?.forEach((item) => {
          let needCreateEdge = false;
          let newEdge = {
            id: `temp_${(Math.random() + 1)
              .toString(36)
              .substring(7)}_${new Date().getSeconds()}`,
            type: "line",
            style: {
              lineWidth: 1,
              stroke: "#5dbc50",
            },
            label: item.label,
            labelCfg: {
              style: {
                fill: this.config.labelColor,
              },
            },
            resourceId: item.id,
            resourceClass: item.metaClass,
          };

          if (Object.keys(currentResource).includes(item.fromId.toString())) {
            needCreateEdge = true;
            newEdge.source = currentResource[item.fromId.toString()];
            newEdge.target = nodeId;
          }

          if (Object.keys(currentResource).includes(item.toId.toString())) {
            needCreateEdge = true;
            newEdge.source = nodeId;
            newEdge.target = currentResource[item.toId.toString()];
          }

          const nodeItem = this.graph.findById(nodeId);
          const existedIds = nodeItem
            .getEdges()
            .map((item) => item.getModel().resourceId);

          if (needCreateEdge && !existedIds.includes(item.id)) {
            this.graph.addItem("edge", newEdge);
          }
        });
      });
    },

    changeSize() {
      const graph = this.graph;
      if (!graph || graph.get("destroyed")) return;
      if (this.config.width && this.config.height) {
        graph.changeSize(this.config.width, this.config.height);
      } else {
        const container = this.$refs.topoContainer;
        if (!container || !container.clientWidth || !container.clientWidth)
          return;
        this.$nextTick(() => {
          graph.changeSize(container.clientWidth, container.clientHeight);
          const mountNode = document.getElementById("mountNode");
          if (mountNode) {
            mountNode.style.width = container.clientWidth + "px";
            mountNode.style.height = container.clientHeight + "px";
          }
        });
      }
    },

    createLink(item) {
      let edge = {
        ...item,
        id: `temp_${item.id}`,
        config: { resourceInfo: item, isVirtualEdge: false },
        source: "",
        target: "",
        label: "",
        resourceClass: item.metaClass,
        resourceId: item.id,
        style: {},
        labelCfg: {
          style: {
            fill: this.config.labelColor,
          },
        },
        fromResourceId: item.fromId,
        toResourceId: item.toId,
      };
      const allNodes = this.graph.getNodes();
      const source = allNodes.filter(
        (node) => node.getModel().resourceId === item.fromId
      )[0];
      const target = allNodes.filter(
        (node) => node.getModel().resourceId === item.toId
      )[0];
      edge.source = source.getModel().id;
      edge.target = target.getModel().id;
      this.graph.addItem("edge", edge);
      // this.save(() => {
      //  // this.getTopologyData(this.currentTopoId);
      // });
    },

    updateTopoConfig(name, newVal) {
      if (newVal.nodeStyle === "card") {
        this.graph.removeHulls();
      }
      if (!name) {
        const nodes = this.graph.findAllByState("node", "selected");
        this.config.nodeStyle = newVal.nodeStyle;
        if (typeof newVal === "object" && nodes.length === 0) {
          this.config = {
            ...this.config,
            ...newVal,
          };
        }
        return;
      }
      if (typeof name === "string") {
        this.config[name] = newVal;
      }
      if (name instanceof Array) {
        name.forEach((key) => {
          this.config[key] = newVal[key];
        });
      }
    },

    handleDownLinkDialogClose() {
      this.downLinkConfig = {
        visible: false,
        id: null,
        model: null,
      };
    },

    addResourceNode(data) {
      this.addResource = null;
      this.$refs.topoTool.addResource = null;
      const confirm = this.$refs.addPhyNode.confirm;
      confirm([data]);
    },

    closeAddResource() {
      this.addResource = null;
      this.$refs.topoTool.addResource = null;
    },
    hasSubnetAuth() {
      return this.$store.getters.roles.includes("subnetTopology");
    },
    ipLocation(ipFilter) {
      this.$refs.ipLocation.openIpTableDialog(ipFilter);
    },
    searchNode(data) {
      // const node = this.graph.find('node', node => node.getModel().resourceId === data.id)
      // if(!node) {
      //   this.$message.error("资源不在该拓扑中!");
      //   return
      // }
      // executeAnimation(node, this.graph);
    },
    openResourcePerformanceDialog(resourceClass, resourceId, type) {
      this.$refs.resourcePerformanceView.openDialog(
        resourceClass,
        resourceId,
        type
      );
    },
    openCurrAlarmDialog(resourceId) {
      this.$refs.currAlarmDialog.openDialog(resourceId);
    },
  },

  watch: {
    $route(to, from) {
      if (this.$$hiteConfig.topo.config.topoAlarm.fixed) {
        if (this.$refs.topoAlarm) {
          const parent = this.$refs.topoAlarm.$el.parentElement;
          if (to.path === "/topology/index") {
            parent.style.display = "block";
          }

          if (from.path === "/topology/index") {
            parent.style.display = "none";
          }
        }
        // this.$refs.topoAlarm
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.main-topo-container {
  &.widget {
    height: 100%;
  }
  position: relative;
  width: 100%;
  height: calc(100vh - 120px);
  overflow: hidden;
  .topo-graph {
    position: relative;
    width: 100%;
    height: calc(100vh - 160px);
  }
  .mount-node {
    position: relative;
    &:fullscreen {
      background-color: var(--basic-bg-color);
    }
    height: 100%;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
  }
  .topo-alarm {
    position: absolute;
    bottom: 0;
    z-index: 999;
    width: 100%;
    height: 300px;
  }
  .topo-alarm-fixed {
    position: fixed;
    width: 100%;
    bottom: 0;
    left: 0;
    z-index: 999;
  }
  ::v-deep .no-ruler {
    .vue-ruler-ref-dot-h,
    .vue-ruler-ref-dot-v {
      display: none;
    }
    .ruler-container .ruler-scale,
    .ruler-container .ruler-scale-text {
      display: none;
    }
  }
}
</style>
<style lang="scss">
.topo-tools-minimap {
  // display: none;
  position: fixed;
  right: 2px;
  bottom: 8px;
  border: 1px solid #e2e2e2;
  background: var(--basic-bg-color);
}

.topo-graph .g6-component-tooltip {
  padding: 10px;
  width: 316px;
  background-color: var(--basic-bg-color);
  box-shadow: 2px 2px 10px 0px rgba(0, 0, 0, 0.25);
  border-radius: 4px 4px 4px 4px;
  opacity: 0;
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
.g6-grid-container {
  display: none;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}
.g6-grid {
  opacity: 0.5;
}

.vue-ruler-content {
  width: 100%;
}

.contextmenu_menu.menu.custom-topo-context {
  opacity: 0;
  background: var(--basic-bg-color);
  .menu_item__available {
    color: var(--basic-font-color);
    &:hover {
      background: var(--left-menu-item-hover-bg);
    }
  }
}
</style>
