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
      :isSaving="isSaving"
      :getLeftTree="getLeftTree"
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
      v-show="config.topoAlarm && mode !== 'widget'"
      :class="
        $$hiteConfig.topo.config.topoAlarm.fixed
          ? 'topo-alarm-fixed'
          : 'topo-alarm'
      "
    >
      <TopoAlarm
        v-if="config.topoAlarm && mode !== 'widget'"
        ref="topoAlarm"
        :topologyId="currentTopoId"
        :alarmConf="config.alarmConf"
        :topoAlarm="config.topoAlarm"
        :parent="this"
      />
    </div>
    <err-notice ref="errNotice"></err-notice>
    <RightAttrBox
      ref="rightAttrBox"
      @updateNodeInfo="updateNodeInfo"
      @updateFloatImg="updateFloatImg"
      :autoConnectEdge="autoConnectEdge"
      :currentTopoId="currentTopoId"
      :graph="graph"
      :parent="this"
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
      @renderFloatImg="renderFloatImg"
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
      @save="save"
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
      :parent="this"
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
    <JdbcVue v-if="jdbcConfig && jdbcConfig.visible" :config="jdbcConfig" />
    <SqlVue v-if="sqlConfig && sqlConfig.visible" :config="sqlConfig" />
    <!--end: ↓ 右键菜单组件 ↓ -->

    <DownLinkDialog
      v-if="downLinkConfig.visible"
      :id="downLinkConfig.id"
      :model="downLinkConfig.model"
      :topoConfig="config"
      @refreshTopo="refreshTopo"
      @close="handleDownLinkDialogClose"
    ></DownLinkDialog>
    <DeviceControlVue ref="deviceControl" />
    <DeviceRefresh ref="deviceRefresh" @refreshTopo="refreshTopo" />
    <LinkRefresh ref="linkRefresh" @refreshTopo="refreshTopo" :graph="graph" />
    <ResourcePerformanceView
      ref="resourcePerformanceView"
      @refreshTopo="refreshTopo"
    />
    <CurrAlarmDialog ref="currAlarmDialog" />
    <HistoryAlarmDialog ref="historyAlarmDialog" />
    <TrapLog ref="trapLogDialog" />

    <RightMenuDiscoverEntry
      ref="RightMenuDiscoverEntry"
      :currentTopoId="currentTopoId"
      :graph="graph"
      @refreshTopo="refreshTopo"
    />

    <hite-beeper
      id="topology_alarm"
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
      id="topology_line_working_state_change"
      type="websocket"
      topics="topology_line_working_state_change"
      @beep="listenLineColorStyle"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_element_add"
      @beep="refreshCurrentTopoByWS"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_element_delete"
      @beep="refreshCurrentTopoByWS"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_line_add"
      @beep="refreshCurrentTopoByWS"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      topics="topology_line_delete"
      @beep="refreshCurrentTopoByWS"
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
    <hite-beeper
      type="websocket"
      :topics="['topology_element_association', 'topology_element_unassociation']"
      @beep="listenElementAssociation"
    ></hite-beeper>
    <hite-beeper
      type="websocket"
      :topics="['topology_resource_monitor_state_change']"
      @beep="monitorStateChange"
    ></hite-beeper>
  </div>
</template>

<script>
// import G6 from "@antv/g6";

// 组件
import VueRulerTool from "vue-ruler-tool";
import { groupBy } from "lodash";

import AddPhyNode from "../childComps/addPhyNode/index.vue";
import AddPhyLink from "../childComps/AddPhyLink.vue";
import TopoTool from "../childComps/topotool/index.vue";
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
import HistoryAlarmDialog from "../childComps/HistoryAlarmDialog.vue";
import TrapLog from "../childComps/TrapLog.vue";
import RightMenuDiscoverEntry from "../childComps/rightMenuDiscoveryEntry/index.vue";

import PingVue from "@/app/components/protocols/ping/index.vue";
import SnmpConnVue from "@/app/components/protocols/snmpConn/index.vue";
import SshVue from "@/app/components/protocols/ssh/index.vue";
import SnmpVue from "@/app/components/protocols/snmp/index.vue";
import TelnetVue from "@/app/components/protocols/telnet/index.vue";
import OnvifVue from "@/app/components/protocols/onvif/index.vue";
import JdbcVue from "@/app/components/protocols/jdbc/index.vue";
import SqlVue from "@/app/components/protocols/sql/index.vue";

// 工具
import ResizeObserverUtil from "@/utils/resizeObserverUtil.js";
import registryTopoNode from "../g6Assets/topoNode";
import registryTopoNodeCard from "../g6Assets/topoNodeCard";
import registryTopoNodeTerminal from "../g6Assets/topoNodeTerminal";
import registryTopoCombo from "../g6Assets/topoCombo";
import registryTopoEdge from "../g6Assets/topoEdge";
// import tooltip from "../g6Assets/tooltip";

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
  getFloatImgModelsMap,
  getDefaultColor,
  updateArrowColor,
  globalConfigApplyElement,
} from "../g6Assets/utils";

// mixins
import emitToolsClick from "./mixins/toolEvent";
import topoEvent from "./mixins/topoEvent";
import contextmenu from "./mixins/contextmenu/index";
import initG6 from "./mixins/initG6";

import {
  getTopology,
  topologySave,
  countDiff,
  getLineListByResourceId,
  getTopologyAlarmConf,
} from "@/api/topology";

import resourceService from "@/api/cmdb/resourceService";

import { linkLabelOptions, nodeLabelOptions, floatBg } from "../constant";
import {
  getJdbcConfig,
  getOnvifConfig,
  getPingConfig,
  getSnmpConfig,
  getSnmpConnConfig,
  getSqlConfig,
  getSSHConfig,
  getTelnetConfig,
} from "@/app/components/protocols/utils/config";
import monitor from "@/app/operation/config/check/monitor";
import { debounceTenSeconds } from "./utils";
import { defaultNameResolver } from 'webpack/lib/NamedChunksPlugin';

const originConfigInit = {
  canvasX: 0,
  canvasY: 0,
  zoom: 1,
  backgroundSet: {
    usePureColor: false,
    color: "#eee",
    bgImg: "",
    floatImg: [],
    bgStyle: "",
  },
  labelColor: getDefaultColor(),
  lineTextColor: getDefaultColor(),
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
  mixins: [emitToolsClick, topoEvent, contextmenu, initG6],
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
    // 是否匹配主题色，默认true
    matchingThemeColor: {
      type: Boolean,
      default: true,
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
    JdbcVue,
    SqlVue,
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
    HistoryAlarmDialog,
    TrapLog,
    errNotice,
    RightMenuDiscoverEntry,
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
      jdbcConfig: getJdbcConfig(),
      sqlConfig: getSqlConfig(),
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
      isSubnet: false,
      observerUtil: new ResizeObserverUtil(),
      currentHull: null,
      lldpViewVisible: false,
      updateHullLock: false,
      needToFitview: false,
      refreshTopoRunning: false,
      tempCanvasPos: {
        zoom: "",
        canvasX: "",
        canvasY: "",
      },
    };
  },

  mounted() {
    this.detectDiscoverySituation();
    this.observerUtil.addResizeListener({
      dom: this.$refs.topoContainer,
      handler: () => this.changeSize(),
    });
    this.initTopo();
    this.listenThemeChange();

    // mock code
    // setInterval(() => {
    //   const mock = {
    //     topology_alarm: [
    //       {
    //         elementId: 357,
    //         resourceId: 8504,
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
    //         resourceId: 2237,
    //         workingState: "unknown",
    //       },
    //     ],
    //     storm_topology_change: [
    //       '{"alarmResourceIds":[1638,2693,2645,9,10,11,107,108,77,78,79,80,81,83,84,539,540,541,542,543]}',
    //     ],

    //     topology_resource_working_state_change: [
    //       { onOffStatusEnum: "OFFLINE", resourceId: 2646, time: 1712037810667 },
    //       { onOffStatusEnum: "OFFLINE", resourceId: 92, time: 1712037810711 },
    //       { onOffStatusEnum: "OFFLINE", resourceId: 110, time: 1712037809945 },
    //     ],
    //     topology_element_add: [
    //       {
    //         createdBy: "",
    //         createdTime: 1744862812088,
    //         flag: "1",
    //         fromId: 19345,
    //         fromResourceId: 9937,
    //         id: 19849,
    //         label: "你好cctv[FP/G(10)]_switch[xe1/28]",
    //         resourceClass: "PhysicalLink",
    //         resourceId: 10056,
    //         stpStatus: "F",
    //         toId: 19448,
    //         toResourceId: 10053,
    //         topologyId: 882,
    //         updatedBy: "",
    //         updatedTime: 1744862812088,
    //         workingState: "unknown",
    //       },
    //     ],
    //   };
    //   this.listenWebsocket(mock);
    //   // this.listenLineColorStyle(mock);
    //   // this.listenLineDashStyle(mock);
    //   // this.socketGraphChange(mock);
    //   // this.listenNodeState(mock);
    //   // this.refreshCurrentTopoByWS(mock);
    // }, 1000);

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

    // !注销带来其他问题，引起其他正在运行的拓扑节点渲染异常。比如：面板拓扑与拓扑管理，共享topoNode.js
    // registryTopoNode({}, true);
    // registryTopoNodeCard({}, true);
    // registryTopoNodeTerminal({}, true);
    // registryTopoCombo({}, true);
    // registryTopoEdge({}, true);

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
          this.changeCurrentTopo({ id: this.topologyId });
        } else if (node && node.isLeaf) {
          this.changeCurrentTopo({ id: node.id });
        }
      } catch (error) {
        console.error("error", error);
      }
    },

    getTopologyData(id, options) {
      return new Promise((resolve, reject) => {
        this.loadTopo = true;
        this.graphTitle = "_拓扑图__" + new Date().toLocaleString();
        const { data, status, message } = getTopology(id).then(({ data }) => {
          if (!data) {
            if (this.changeLoading) {
              this.changeLoading(false);
            }
            this.$refs.errNotice.open("拓扑图已被删除");
            this.$emit("isBusy", false);
            reject();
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
          this.config.syncResourceClass =
            data.syncResourceClass.split(",") || [];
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

          this.graphTitle = data.label + this.graphTitle;

          // 通过resourceId 查找对应的名称
          const nodesResourceIds =
            data.elements.filter((item) => item.resourceId) || [];
          const linksResourceIds =
            data.lines.filter((item) => item.resourceId) || [];

          const self = this;
          resourceService
            .topoPeek([...nodesResourceIds, ...linksResourceIds])
            .then((res) => {
              function rewriteObjectForLabelType(object, item) {
                //oldModel 与 node.getModel() 的数据结构相同
                const oldModel = object.find(
                  (obj) => obj.resourceId === item.id
                );
                if (!oldModel) {
                  return;
                }

                if (!oldModel.config) {
                  if (item.metaClass === "PhysicalLink") {
                    oldModel.config = {
                      // 可以注释掉，因为下面这行直接去做全局设置同步了
                      // linkLabelType: self.config.linkLabelType,
                      syncGlobalConfig: true,
                    };
                  } else {
                    oldModel.config = {
                      nodeLabelType: self.config.nodeLabelType,
                    };
                  }
                }

                // todo: 需要在这里更新 fromId 和 toId 的数据逻辑
                if (item.metaClass === "PhysicalLink") {
                  // 如果缓存的图元数据 from-to 恰好与cmdb 的 from-to 相反，说明更换过链路方向，需要修改箭头指向
                  if (
                    oldModel.fromResourceId === item.toId &&
                    oldModel.toResourceId === item.fromId
                  ) {
                    // 链路资源详情可以切换起点终点
                    oldModel.config.needSwapPort = true;
                  }
                }

                // !要复写原 oldModel.config,不要产生新的
                oldModel.config.resourceInfo = {
                  ...item,
                };

                if (item.hostId) {
                  oldModel.config.hostId = item.hostId;
                }

                if (item.workingState) {
                  oldModel.workingState = item.workingState;
                }

                if (item.stpStatus) {
                  oldModel.stpStatus = item.stpStatus;
                }

                // 如果是默认图片(非用户自定义)，则需要查询上级的图片资源是否更新
                if (!oldModel.config.hasImged) {
                  if (item.icon) {
                    oldModel.img = item.icon;
                  }
                }
              }

              let list = res.data;
              list = this.__washResourceIcon(list);

              const existedResourceIds = [];

              list.forEach((item) => {
                if (item.metaClass === "PhysicalLink") {
                  rewriteObjectForLabelType.call(this, data.lines, item);
                } else {
                  rewriteObjectForLabelType.call(this, data.elements, item);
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
              this.topoData.edges = edgesToG6(
                data.lines,
                this.config,
                this.graph,
                {
                  AlarmLevel: this.__getTopoAlarmLevel(),
                  theme: this.$$theme,
                  mode: this.mode,
                }
              );
              this.topoData.combos = combosToG6(data.elements, this.config);

              // 超过 300 的节点，强制渲染为无边框模式，因为有边框的界面会非常混乱
              if (data.elements.length > 300) {
                data.elements = data.elements.map((item) => ({
                  ...item,
                  type: item.type === "node" ? "topo-node" : item.type,
                }));
              }

              // 如果所有的数据室同步过来的，没有 xy，那么自动对焦
              if (
                data.elements.length > 0 &&
                data.elements.every(
                  (item) => item.x === null && item.y === null
                )
              ) {
                this.needToFitview = true;
              }

              this.topoData.nodes = nodesToG6(data.elements, {
                theme: this.$$theme,
                topoConfig: this.config
              });

              if (this.$refs["topoTool"]) {
                this.$refs["topoTool"].showNodeStyle =
                  data.elements.length < 300;
              }
              if (typeof options?.fn === "function") {
                fn();
              }
              if (typeof options === "function") {
                options();
              }
              this.initG6(options);
              this.loadTopo = false;
              resolve();
            });
        });
      });
    },

    save(fn, options) {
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
      const floatImgModelsMap = getFloatImgModelsMap({ nodes });

      if (topologySaveData.config.backgroundSet?.floatImg) {
        const { floatImg } = topologySaveData.config.backgroundSet;

        if (Array.isArray(floatImg)) {
          topologySaveData.config.backgroundSet.floatImg = floatImg.map(
            (item) => {
              if (floatImgModelsMap.has(item.id)) {
                const floatImgModel = floatImgModelsMap.get(item.id);
                item.x = floatImgModel.x;
                item.y = floatImgModel.y;
              }
              return item;
            }
          );
        }
      }

      //validate same resourid
      const groupByResourceId = groupBy(
        topologySaveData.elements.filter((item) => item.type !== "virtualNode"),
        ({ resourceId }) => resourceId
      );

      for (let item in groupByResourceId) {
        if (item && groupByResourceId[item].length > 1) {
          console.error(
            "保存时触发的重复IP",
            groupByResourceId[item][0].ip,
            `重复数量：${groupByResourceId[item].length}个`,
            `移除${groupByResourceId[item].length - 1}个`
          );

          const needRemoveDuplicate = [];
          groupByResourceId[item].forEach((nodeData, index) => {
            const node = this.graph.findById(nodeData.id);
            if (index > 0) {
              // 同资源有一个以上的图元，说明资源有重复
              needRemoveDuplicate.push(nodeData.id || nodeData.tempId);
            }
          });
          // 默认删除 id 数字比较大的
          topologySaveData.elements = topologySaveData.elements.filter(
            (item) => !needRemoveDuplicate.includes(item.id || item.tempId)
          );
          this.deleteElementIds.push(...needRemoveDuplicate);
        }
      }

      const combos = this.graph.getCombos();
      topologySaveData.elements = topologySaveData.elements.concat(
        combosToServer(combos)
      );

      const edges = this.graph.getEdges();
      topologySaveData.lines = edgesToServer(edges);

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

      topologySaveData.deleteLineIds = Array.from(
        new Set(this.deleteLineIds.map((item) => parseInt(item)))
      );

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
            this.$refs.topoTool.showSaveTip = false;
            if (fn) {
              fn();
            } else {
              this.$message.success("保存成功");
              this.getLeftTree().getCategoryTree();
            }
          });
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },

    refreshTopo(options) {
      if (!this.isEdit) {
        this.getTopologyData(this.currentTopoId, options);
      }
    },

    addEdge(value) {
      if (value) {
        this.graph.emit("canvas:click", {});
        this.graph.setMode("editEdge");
      } else {
        this.graph.setMode("editNode");
      }
    },

    async delete(options) {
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

      if (edges.length > 0 && edges.every(item => item.getModel().config?.notSave)) {
        this.$message.error("选中链路不可删除");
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
      isDelete = true;
      nodes.forEach((item) => {
        const model = item.getModel();
        if (!model.id.includes(floatBg)) {
          const allNodeEdge = item.getEdges();
          allNodeEdge.map((item) => {
            const model = item.getModel();
            this.deleteLineIds.push(model.id);
          });

          if (!model.id.includes("temp")) {
            this.deleteElementIds.push(model.id);
          }
        } else {
          const restBg = this.config.backgroundSet.floatImg.filter(
            (item) => item.id !== model.id
          );
          this.config.backgroundSet.floatImg = restBg;
        }

        needToDelete.push(item);
      });

      edges.forEach((item) => {
        const model = item.getModel();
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
        this.graph.expandCombo(item);
        this.graph.uncombo(item);
        if (!model.id.includes("temp")) {
          this.deleteElementIds.push(model.id);
        }
      });

      if (isDelete) {
        if (!options?.callback) {
          this.unSaveChange = true;
          this.$message.success("删除成功");
          this.save(() => {
            // nothing ,【保存】!
          })
        } else {
          options?.callback();
        }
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
    changeCurrentTopo({ id, isSubnet, searchLabel, locationData }) {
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
      this.$refs["topoTool"].statisVisible = false;
      this.$refs["topoTool"].showSaveTip = false;
      this.$refs["rightAttrBox"].drawer = false;
      this.deletedNodes = [];
      if (id) {
        this.getTopologyData(id, () => {}).then(() => {
          this.$nextTick(() => {
            this.$refs["topoTool"].searchLabel = searchLabel;
            this.$refs["topoTool"].locationData = locationData;
            if (searchLabel != null && searchLabel !== "") {
              this.$refs["topoTool"].jumpInFromLocationTable();
            }
          });
        });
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

    updateFloatImg(info) {
      // 浮动节点是一种特殊节点，常用于背景展示，浮动节点的数据并不会直接存储在 elements 对象里。
      // 而是存储在 config.backgroundSet.floatImg 里。
      // 所以需要更新 currentImg 的数据
      const { id, isLock, width, height } = info;
      const floatImgList = this.config.backgroundSet.floatImg;
      const currentImg = floatImgList.filter((item) => item.id === id)[0];
      const currentNode = this.graph.findById(id);
      const model = currentNode.getModel();
      currentImg.width = width;
      currentImg.height = height;
      currentImg.isLock = isLock;
      let newModel = { ...model, ...info };
      this.graph.updateItem(currentNode, newModel);
      if (info.isLock) {
        currentNode.lock();
      } else {
        currentNode.unlock();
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

    renderFloatImg(imgList) {
      const attrbox = this.$refs["rightAttrBox"].$refs;
      if (attrbox["floatImgNode"]) {
        this.$refs["rightAttrBox"].toggleVisible(false);
      }

      for (let i = 0; i < imgList.length; i++) {
        if (!imgList[i]) {
          continue;
        }
        // const { img, label, width, height, x, y, isLock } = item;
        const { id, img, label, x, y, width, height, isLock } = imgList[i];
        // 先清空再添加
        let nodeList = this.graph.getNodes();
        nodeList.forEach((item) => {
          const model = item.getModel();
          if (model.id.includes(floatBg)) {
            this.graph.removeItem(item);
          }
        });

        const imgDom = document.createElement("img");
        const src = "ops/api/v1/icon/download/" + img;
        imgDom.src = src;
        imgDom.onload = () => {
          const model = {
            id,
            type: "topo-node",
            x,
            y,
            width: width || imgDom.width,
            height: height || imgDom.height,
            img,
            label,
            isLock: isLock || false,
            config: {
              nodeType: "float-node",
            },
          };

          let node = this.graph.addItem("node", model);
          // if (!this.isEdit) {
          //   node.enableCapture(false);
          // }
          setTimeout(() => {
            node.toBack();
          }, 1000);

          if (isLock) {
            node.lock();
          } else {
            node.unlock();
          }
        };
      }
    },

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
      try {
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
              if (this.$refs["topoAlarm"]) {
                this.$refs["topoAlarm"].loadPage({
                  pageNum: 1,
                  pageSize: 15,
                  filters: [],
                  order: "",
                  sort: {
                    column: "alarmTime",
                    order: "desc",
                  },
                });
              }
              updateTree = true;
              item.update({
                alarmCount: allResource[resourceId].count,
                maxLevel: allResource[resourceId].maxLevel,
              });
            }
          });

          this.graph?.getEdges()?.forEach((item) => {
            let model = item.getModel();
            const { resourceId } = model;
            const condition = Object.keys(allResource).includes(
              resourceId?.toString()
            );

            if (condition) {
              if (this.$refs["topoAlarm"]) {
                this.$refs["topoAlarm"].loadPage({
                  pageNum: 1,
                  pageSize: 15,
                  filters: [],
                  order: "",
                  sort: {
                    column: "alarmTime",
                    order: "desc",
                  },
                });
              }
              updateTree = true;

              model = updateArrowColor(model, {
                AlarmLevel: this.__getTopoAlarmLevel(),
                updateModel: {
                  alarmCount: allResource[resourceId].count,
                  maxLevel: allResource[resourceId].maxLevel,
                },
              });
              item.update({
                alarmCount: allResource[resourceId].count,
                maxLevel: allResource[resourceId].maxLevel,
                style: model.style,
              });
            }
          });

          if (updateTree) {
            // 更新子图告警数量
            this.$nextTick(() => {
              const getCategoryTree = this.getLeftTree().getCategoryTree;
              const debounceFn = debounceTenSeconds(getCategoryTree);
              debounceFn({delayTime: this.$$hiteConfig.alarm.config.delayTime});
              // this.getLeftTree().getCategoryTree();
            });
          }
        }

        if (val.topology_indicator) {
          const allPerformance = val.topology_indicator?.reduce(
            (acc, cur, i) => {
              acc[cur.resourceId] = cur;
              return acc;
            },
            {}
          );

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
                  if (
                    type === "options" &&
                    Number(option.val) === Number(val)
                  ) {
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
      } catch (error) {
        console.trace("error", error);
      }
    },

    listenLineDashStyle(val) {
      // 阻塞端口绘制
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
            // 画布更新 ， 环网链路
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
          let model = item.getModel();
          if (linesChangeResourceIds.includes(model.resourceId)) {
            let deviceOff = false;
            // 当且仅当链路状态为 unknown 或 online 时，且有一端设备掉线，此链路被认为疑似掉线
            if (
              ["UNKNOWN", "ONLINE"].includes(
                linesChange[model.resourceId].workingState?.toUpperCase()
              )
            ) {
              const source = item.getSource().getModel();
              const target = item.getTarget().getModel();
              if (
                source.config?.resourceInfo?.workingState?.toUpperCase() ===
                  "OFFLINE" ||
                target.config?.resourceInfo?.workingState?.toUpperCase() ===
                  "OFFLINE"
              ) {
                deviceOff = true;
              }
            }

            const currentLine = linesChange[model.resourceId];
            if (currentLine?.monitorState.toString() === "0") {
              deviceOff = false;
              linesChange[model.resourceId].workingState = "ONLINE";
            }

            model = updateArrowColor(model, {
              AlarmLevel: this.__getTopoAlarmLevel(),
              updateModel: { deviceOff },
            });
            // 画布更新
            item.update({
              workingState: linesChange[model.resourceId].workingState,
              deviceOff,
              monitorState: currentLine?.monitorState,
              model: model.style,
            });
          }
        });
      }
    },

    socketGraphChange(val) {
      // 网络风暴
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
            this.currentHull = null;
          }
          this.updateHullLock = false;
        }
      }
    },

    refreshCurrentTopoByWS(val) {
      if (val.topology_element_delete) {
        if (this.graph) {
          const { nodes } = this.graph.save();
          nodes.forEach((item) => {
            if (item.resourceId) {
              if (val.topology_element_delete.includes(item.resourceId)) {
                const findItem = this.graph.findById(item.id);
                this.graph.removeItem(findItem);
              }
            }
          });
        }
      }

      if (val.topology_line_delete) {
        const { edges } = this.graph.save();
        edges.forEach((item) => {
          if (item.resourceId) {
            if (val.topology_line_delete.includes(item.resourceId)) {
              const findItem = this.graph.findById(item.id);
              this.graph.removeItem(findItem);
            }
          }
        });
      }

      if (val.topology_element_add || val.topology_line_add) {
        const currentTopo = this.currentTopoId;
        const nodeTopoId = val.topology_element_add?.some(
          (item) => item.topologyId == currentTopo
        );
        const lineTopoId = val.topology_line_add?.some(
          (item) => item.topologyId == currentTopo
        );
        if (this.refreshTopoRunning) {
          // return;
        }

        if (nodeTopoId || lineTopoId) {
          this.refreshTopoRunning = true;
          if (!this.isEdit) {
            this.refreshTopo({ notMove: true });
          }
          setTimeout(() => {
            this.refreshTopoRunning = false;
          }, 3000);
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
            // 更新资源统计
            this.$refs.topoTool.showStatistic();

            // 疑似掉线逻辑
            const relativeEdge = item.getEdges();
            const onOffStatusEnum =
              nodesChange[model.resourceId].onOffStatusEnum?.toUpperCase();
            if (onOffStatusEnum === "OFFLINE") {
              // 如果设备掉线了，与之相连的链路为 online 时处理为疑似告警
              relativeEdge.forEach((item) => {
                let model = item.getModel();
                if (
                  ["ONLINE", "UNKNOWN"].includes(
                    model.workingState?.toUpperCase()
                  ) &&
                  model.monitorState !== "0"
                ) {
                  model = updateArrowColor(model, {
                    AlarmLevel: this.__getTopoAlarmLevel(),
                    updateModel: { deviceOff: true },
                  });
                  item.update({
                    deviceOff: true,
                    style: model.style,
                  });
                }
              });
            } else if (onOffStatusEnum === "ONLINE") {
              // 当设备恢复在线时，需要查找相关链路，或许相关链路的两端状态，均为在线，且链路本身也在线时，关闭疑似告警状态(deviceOff)
              relativeEdge.forEach((item) => {
                let model = item.getModel();
                if (model.deviceOff) {
                  const source = item.getSource().getModel();
                  const target = item.getTarget().getModel();
                  let setToFalse = false;
                  // 正常有状态的设备
                  if (
                    source.config?.resourceInfo?.workingState?.toUpperCase() ===
                      "ONLINE" &&
                    target.config?.resourceInfo?.workingState?.toUpperCase() ===
                      "ONLINE"
                  ) {
                    setToFalse = true;
                  }
                  // hub特殊处理
                  if (
                    source.resourceClass === "hubDevice" ||
                    target.resourceClass === "hubDevice"
                  ) {
                    setToFalse = true;
                  }

                  if (setToFalse) {
                    model = updateArrowColor(model, {
                      AlarmLevel: this.__getTopoAlarmLevel(),
                      updateModel: { deviceOff: false },
                    });
                    item.update({
                      deviceOff: false,
                      style: model.style,
                    });
                  }
                }
              });
            }
          }
        });
      }
    },

    listenElementAssociation(val) {
       // topology_element_association: [1,2,3,4]
      this.graph?.getNodes()?.forEach((item) => {
        const model = item.getModel();
        if (val.topology_element_association) {
          if (val.topology_element_association.includes(model.resourceId)) {
            item.update({
              association: true,
            });
          }
        }
        if (val.topology_element_unassociation) {
          if (val.topology_element_unassociation.includes(model.resourceId)) {
            item.update({
              association: false,
            });
          }
        }
      })
    },

    monitorStateChange(val) {
      if (val.topology_resource_monitor_state_change) {
        if (this.graph) {
          this.refreshTopo();
        }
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
      // http://192.168.7.24:8585/browse/NMS2-6820
      let edge = {
        ...item,
        id: `temp_${item.id}`,
        config: {
          resourceInfo: item,
          isVirtualEdge: false,
          linkLabelType: this.config.linkLabelType,
        },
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
      // this.$nextTick(() => {
      //   if (this.isEdit) {
      //     this.save(() => {
      //       setTimeout(() => {
      //         this.getTopologyData(this.currentTopoId);
      //       }, 1000);
      //     });
      //   } else {
      //     setTimeout(() => {
      //       this.getTopologyData(this.currentTopoId);
      //     }, 1000);
      //   }
      // });
      this.applyGlobalConfigOnNewElement(item);
    },

    applyGlobalConfigOnNewElement(item) {
      // 找到新增的链路资源id，赋予全局样式
      const newEdge = this.graph.getEdges().filter((edge) => {
        return edge.getModel().resourceId === item.id;
      });
      if (newEdge.length > 0) {
        const model = newEdge[0].getModel();
        const newModel = globalConfigApplyElement(model, this.config, {
          AlarmLevel: this.__getTopoAlarmLevel(),
        });
        newEdge[0].update(newModel);
      }
      this.save(() => {
        // this empty fn only for skip tip
      });
    },

    initAddLineConfig(lineResourceId) {
      if (this.topoData.edges && this.topoData.edges.length > 0) {
        const findLine = this.topoData.edges.find(
          (line) => line.resourceId === lineResourceId
        );
        if (findLine) {
          findLine.config = { ...findLine.config, ...this.config };
        }
      }
    },

    updateTopoConfig(name, newVal) {
      if (newVal.nodeStyle === "card") {
        this.graph.removeHulls();
      }
      if (!name) {
        const nodes = this.graph.findAllByState("node", "selected");
        this.config.nodeStyle = newVal.nodeStyle;
        if (typeof newVal === "object" && nodes.length === 0) {
          // 仅当没有选择节点时，触发全局配置更新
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
      if (this.isEdit) {
        confirm([data]);
      } else {
        confirm([data], {
          cb: () => {
            this.save(() => {
              //nothing just for hide message
            });
          },
        });
      }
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

    openHistoryAlarmDialog(resourceId) {
      this.$refs.historyAlarmDialog.openDialog(resourceId);
    },

    updatePosition(options) {
      getTopology(this.currentTopoId).then(({ data }) => {
        const positionMap = {};
        if (data.elements.length > 0) {
          data.elements.forEach((item) => {
            positionMap[item.id] = { x: item.x, y: item.y };
          });

          this.graph.getNodes().forEach((item) => {
            const model = item.getModel();
            if (positionMap[model.id]) {
              this.graph.updateItem(item, { ...positionMap[model.id] });
            }
          });
        }
      });
    },

    async detectDiscoverySituation() {
      const resourceRes = await resourceService.tree();

      if (resourceRes.status === 200) {
        if (resourceRes.data[0].count === 0) {
          window.localStorage.setItem("noResource", true);
          this.$hiteConfirm("检测到没有资源，是否开始自动发现？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }).then(() => {
            this.$refs.RightMenuDiscoverEntry.visible = true;
          });
        }
      }
      // 判断资源结果
    },

    listenThemeChange() {
      window.addEventListener("themeChange", (e) => {
        // store 数据更新有延迟，原因未知
        this.$nextTick(() => {
          if(this.graph) {
            const nodes = this.graph.getNodes();
            nodes.forEach((node) => {
              node.update({});
            });

            const edges = this.graph.getEdges();
            edges.forEach((edge) => {
              edge.update({});
            });
          }
        })
      });
    },

    renderTopologyLayout(offsetHeight) {
      const container = this.$refs.topoContainer;
      this.$nextTick(() => {
        this.graph.changeSize(
          container.clientWidth,
          container.clientHeight - 40 - offsetHeight
        );
      });
    },
  },

  watch: {
    $route(to, from) {
      if (this.$$hiteConfig.topo.config.topoAlarm.fixed) {
        if (this.$refs.topoAlarm) {
          const parent = this.$refs.topoAlarm.$el.parentElement;
          if (to.path === "/topology/index" && this.config.topoAlarm) {
            parent.style.display = "block";
          }

          // http://192.168.7.24:8585/browse/NMS2-7885
          if (from.path === "/topology/index" & to.path !== from.path) {
            parent.style.display = "none";
          }
        }
      }

      if (to.path === "/monitor/topology") {
        this.detectDiscoverySituation();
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
        font-weight: bold;
      }

      .value {
        margin-left: 2px;
        min-width: 150px;
        max-width: 300px;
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

        .alarm-item {
          i {
            display: inline-block;
            margin-left: 4px;
            margin-right: 4px;
            position: relative;
            top: 3px;
            width: 8px;
            height: 8px;
            border-radius: 50%;
          }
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
      color: #fff;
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
  background: var(--basic-bg-color);

  .menu_item__available {
    color: var(--basic-font-color);
    background: var(--basic-bg-color);

    &:hover {
      background: var(--left-menu-item-hover-bg);
    }
  }
}

.no-ruler {
  .vue-ruler-h {
    span {
      display: none;
    }
  }

  .vue-ruler-v {
    span {
      display: none;
    }
  }
}
</style>
