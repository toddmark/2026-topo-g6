<template>
  <div class="main-topo-container" :class="mode === 'widget' && 'widget'" ref="topoContainer">
    <TopoTool v-show="mode !== 'widget'" ref="topoTool" @emitToolsClick="emitToolsClick" v-bind="$attrs"
      :topoConfig="config" :graph="graph" :currentTopoId="currentTopoId" :alarmLevel="alarmLevel" :loadTopo="loadTopo"
      :isSubnet="isSubnet" :isSaving="isSaving" :getLeftTree="getLeftTree"
      :isRoleTopo="isRoleTopo"
    />
    <!-- !注意，此DOM层级禁止改动，会影响查看态，编辑态。网格，背景色，背景图等功能正常显示 -->
    <vue-ruler-tool :content-layout="{ left: -18, top: -18 }" :is-scale-revise="false" :visible.sync="isEdit"
      :step-length="50" :isHotKey="false" class="no-ruler">
      <div class="topo-graph" :style="{
        width: config.width ? config.width + 'px' : '100%',
        height: config.height ? config.height + 'px' : null,
      }">
        <div ref="mountNode" class="mount-node" :id="mountNodeId"></div>
      </div>
    </vue-ruler-tool>
    <div v-show="!loadTopo && config.topoAlarm && mode !== 'widget'" :class="$$hiteConfig.topo.config.topoAlarm.fixed
        ? 'topo-alarm-fixed'
        : 'topo-alarm'
      ">
      <TopoAlarm v-if="!loadTopo && config.topoAlarm && mode !== 'widget'" ref="topoAlarm" :topologyId="currentTopoId"
        :alarmConf="config.alarmConf" :topoAlarm="config.topoAlarm" />
    </div>
    <err-notice ref="errNotice"></err-notice>
    <RightAttrBox
      ref="rightAttrBox"
      @updateNodeInfo="updateNodeInfo"
      @updateFloatImg="updateFloatImg"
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
      v-if="bgSetDialogCfg.visible"
      ref="backgroundSetDialog"
      :visible="bgSetDialogCfg.visible"
      :value="bgSetDialogCfg.value"
      @renderBackgroundImg="renderBackgroundImg"
      @renderFloatImg="renderFloatImg"
      @confirm="closeBgSetDialog"
      @close="closeBgSetDialog"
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

    <TopoAlarmConfigVue ref="topoAlarmConfig" :topologyId="currentTopoId" :parent="this" :alarmConf="config.alarmConf"
      :alarmLevel="__getTopoAlarmLevel()" @updateTopoConfig="updateTopoConfig"
      :topoConfig="config"
    />

    <AddResource ref="addResource" :resource="addResource" :parent="this" @addResourceNode="addResourceNode"
      @closeAddResource="closeAddResource" />

    <CleanDeletedVue ref="cleanDeleted" :deletedNodes="deletedNodes" @batchDelete="batchDelete" />

    <SyncDialog v-if="$$hiteConfig.topo.config.toolbar.syncDialog" ref="syncDialog" :config="{
      syncResourceClass: config.syncResourceClass,
      syncIp: config.syncIp,
    }" @updateTopoConfig="
        (params) => updateTopoConfig(['syncResourceClass', 'syncIp'], params)
      " />

    <GlobalConfigVue v-if="!loadTopo" ref="globalConfigDialog" :config="config" :graph="graph" :topoRef="this"
      @updateTopoConfig="updateTopoConfig" />
    <LldpViewVue v-if="lldpViewVisible" ref="lldpView" :topologyId="currentTopoId" :topoRef="this"
      :topoConfig="config" @close="lldpViewClose" @refreshTopo="refreshTopo" />
    <IpLocation v-if="!loadTopo" ref="ipLocation" :topoRef="this" @searchNode="searchNode" />
    <can-be-use ref="canBeUse" />

    <!-- ↓ 右键菜单组件 ↓ -->
    <PingVue v-if="pingConfig && pingConfig.visible" :config="pingConfig" />
    <SnmpConnVue v-if="snmpConnConfig && snmpConnConfig.visible" :config="snmpConnConfig" />
    <SshVue v-show="sshConfig" :config="sshConfig" />
    <OpcuaVue v-show="opcuaConfig" :config="opcuaConfig" />
    <SnmpVue v-if="snmpConfig && snmpConfig.visible" :config="snmpConfig" />
    <TelnetVue v-show="telnetConfig" :config="telnetConfig" />
    <OnvifVue v-if="onvifConfig && onvifConfig.visible" :config="onvifConfig" />
    <JdbcVue v-if="jdbcConfig && jdbcConfig.visible" :config="jdbcConfig" />
    <HiviewVue v-if="hiviewConfig && hiviewConfig.visible" :config="hiviewConfig" />
    <SqlVue v-if="sqlConfig && sqlConfig.visible" :config="sqlConfig" />
    <DownLinkDialog v-if="downLinkConfig.visible" :id="downLinkConfig.id" :model="downLinkConfig.model"
      :topoConfig="config" @refreshTopo="refreshTopo" @close="handleDownLinkDialogClose"></DownLinkDialog>
    <DeviceControlVue ref="deviceControl" />
    <DeviceRefresh ref="deviceRefresh" @refreshTopo="refreshTopo" />
    <LinkRefresh ref="linkRefresh" @refreshTopo="refreshTopo" :graph="graph" />
    <NeighborDiscovery
      v-if="neighborDiscoveryVisible"
      ref="neighborDiscovery"
      :visible.sync="neighborDiscoveryVisible"
      :graph="graph"
      :topologyId="currentTopoId"
      :topoConfig="config"
    />
    <InterconnectionDevice
      v-if="interconnectionDeviceVisible"
      ref="interconnectionDevice"
      :visible.sync="interconnectionDeviceVisible"
      :graph="graph"
      :topologyId="currentTopoId"
      :topoConfig="config"
    />
    <ResourcePerformanceView ref="resourcePerformanceView" @refreshTopo="refreshTopo" />
    <CurrAlarmDialog ref="currAlarmDialog" />
    <ImportPosition
      ref="importPosition"
      @refreshTopo="refreshTopo"
      :currentTopoId="currentTopoId"
    />
    <ContextMenuDeleteDialog ref="contextMenuDeleteDialog"  :topoRef="this"/>
    <RightMenuDiscoverEntry
      ref="RightMenuDiscoverEntry"
      :currentTopoId="currentTopoId"
      :graph="graph"
      @refreshTopo="refreshTopo"
    />

    <!-- ↑ 右键菜单组件 ↑ -->
    <hite-beeper id="topology_alarm" type="websocket" topics="topology_alarm" @beep="listenWebsocket"></hite-beeper>
    <hite-beeper type="websocket" topics="topology_indicator" @beep="listenWebsocket"></hite-beeper>
    <hite-beeper type="websocket" topics="topology_line_stp_status_change" @beep="listenLineDashStyle"></hite-beeper>
    <hite-beeper id="topology_line_working_state_change" type="websocket" topics="topology_line_working_state_change"
      @beep="listenLineColorStyle"></hite-beeper>
    <hite-beeper type="websocket" topics="topology_element_add" @beep="refreshCurrentTopoByWS"></hite-beeper>
    <hite-beeper type="websocket" topics="topology_element_delete" @beep="refreshCurrentTopoByWS"></hite-beeper>
    <hite-beeper type="websocket" topics="topology_line_add" @beep="refreshCurrentTopoByWS"></hite-beeper>
    <hite-beeper type="websocket" topics="topology_line_delete" @beep="refreshCurrentTopoByWS"></hite-beeper>
    <hite-beeper type="websocket" topics="topology_resource_working_state_change" @beep="listenNodeState"></hite-beeper>
    <hite-beeper type="websocket" topics="storm_topology_change" @beep="socketGraphChange"></hite-beeper>
    <hite-beeper type="websocket" topics="storm_config_change" @beep="socketGraphChange"></hite-beeper>
  </div>
</template>

<script>
// import G6 from "@antv/g6";
import { groupBy } from "lodash";

// 组件
import VueRulerTool from "vue-ruler-tool";

import AddPhyNode from "../childComps/addPhyNode/index.vue";
import AddPhyLink from "../childComps/AddPhyLink.vue";
import TopoTool from "../childComps/TopoTool/index.vue";
import RightAttrBox from "../rightAttrBox/index.vue";
import TopoAlarm from "../childComps/topoAlarm/index.vue";
import TopoAlarmConfigVue from "../childComps/topoAlarmConfig/index.vue";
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
import NeighborDiscovery from "../childComps/lldp/neighborDiscovery/index.vue";
import InterconnectionDevice from "../childComps/lldp/interconnectionDevice/index.vue";


import CurrAlarmDialog from "../childComps/CurrAlarmDialog/index.vue";
import RightMenuDiscoverEntry from "../childComps/rightMenuDiscoveryEntry/index.vue";
import ImportPosition from "../childComps/importPosition.vue";
import ContextMenuDeleteDialog from "../childComps/ContextMenuDeleteDialog.vue";


import PingVue from "@/app/components/protocols/ping/index.vue";
import SnmpConnVue from "@/app/components/protocols/snmpConn/index.vue";
import SshVue from "@/app/components/protocols/ssh/index.vue";
import OpcuaVue from "@/app/components/protocols/opcua/index.vue";
import SnmpVue from "@/app/components/protocols/snmp/index.vue";
import TelnetVue from "@/app/components/protocols/telnet/index.vue";
import OnvifVue from "@/app/components/protocols/onvif/index.vue";
import JdbcVue from "@/app/components/protocols/jdbc/index.vue";
import HiviewVue from "@/app/components/protocols/hiview/index.vue";
import SqlVue from "@/app/components/protocols/sql/index.vue";

// 工具
import ResizeObserverUtil from "@/utils/resizeObserverUtil.js";
import { getObject, getUrlByCode } from "@/utils/index";
import utils from "@/utils/utils.js";
import registryTopoNode from "../g6Assets/topoNode";
import registryTopoNodeCard from "../g6Assets/topoNodeCard";
import registryTopoNodeTerminal from "../g6Assets/topoNodeTerminal";
import registryTopoCombo from "../g6Assets/topoCombo";
import registryTopoEdge from "../g6Assets/topoEdge";
// import tooltip from "../g6Assets/tooltip";

import {
  nodesToG6,
  nodesToServer,
  getFloatImgModelsMap,
  edgesToG6,
  edgesToServer,
  combosToServer,
  combosToG6,
  isFloatImgById,
  needeUseDefaultNodeImg,
  nodeDefaultImg,
  isVirtualNode,
  Grid,
  formatEdgeLabel,
  isWholeNetTopo,
  renderHull,
  executeAnimation,
  getDefaultColor,
  updateArrowColor,
  globalConfigApplyElement,
  floatImageTool,
} from "../g6Assets/utils";

// mixins
import emitToolsClick from "./mixins/toolEvent";
import topoEvent from "./mixins/topoEvent";
import contextmenu from "./mixins/contextmenu/index.js";
import initG6 from "./mixins/initG6";
import socketEvent from "./mixins/socketEvent.js";
import globalConfig from "./mixins/globalConfig";
import canBeUse from "./mixins/canBeUse.js";

import {
  getTopology,
  topologySave,
  countDiff,
  getLineListByResourceId,
  getTopologyAlarmConf,
} from "@/api/topology";

import resourceService from "@/api/cmdb/resourceService";

import {
  floatBg,
  linkLabelOptions,
  nodeLabelOptions,
  originConfigInit,
} from "../constant";
import {
  getJdbcConfig,
  getHiviewConfig,
  getOnvifConfig,
  getPingConfig,
  getSnmpConfig,
  getSnmpConnConfig,
  getSqlConfig,
  getSSHConfig,
  getOpcUaConfig,
  getTelnetConfig,
} from "@/app/components/protocols/utils/config";
import { getBgSetDialogCfg } from "./utils/config";

const { jsonCopy } = utils;

export default {
  name: "MainTopoIndex",
  mixins: [
    socketEvent, // socket事件
    emitToolsClick, // 工具栏事件
    topoEvent, // 拓扑事件
    contextmenu, // 右键菜单事件
    initG6, // 初始化g6
    globalConfig, // 全局配置事件
    canBeUse, //拓扑全局遮罩层
  ],
  props: {
    mode: {
      type: String,
      default: "default",
    },
    topologyId: {
      type: Number,
    },
    mountId:  {
      type: String,
      default: "topo-container"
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
    OpcuaVue,
    SnmpVue,
    TelnetVue,
    OnvifVue,
    JdbcVue,
    HiviewVue,
    SqlVue,
    CleanDeletedVue,
    DownLinkDialog,
    DeviceControlVue,
    DeviceRefresh,
    LinkRefresh,
    NeighborDiscovery,
    InterconnectionDevice,
    SyncDialog,
    GlobalConfigVue,
    LldpViewVue,
    IpLocation,
    ResourcePerformanceView,
    CurrAlarmDialog,
    errNotice,
    RightMenuDiscoverEntry,
    ImportPosition,
    ContextMenuDeleteDialog,

  },
  computed: {
    isEdit() {
      if (this.graph?.getCurrentMode().includes("edit")) {
        return true;
      } else {
        return false;
      }
    },

    isRoleTopo() {
      return this.resData.type === 'role';
    }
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
      mountNodeId: this.mountId
        ? `mountNode-${this.mountId}`
        : "mountNode",
      deleteElementIds: [],
      deleteLineIds: [],
      isDraging: false,
      isHover: false,
      createEdgeId: null,
      pingConfig: getPingConfig(),
      snmpConnConfig: getSnmpConnConfig(),
      sshConfig: getSSHConfig(),
      opcuaConfig: getOpcUaConfig(),
      snmpConfig: getSnmpConfig(),
      telnetConfig: getTelnetConfig(),
      onvifConfig: getOnvifConfig(),
      jdbcConfig: getJdbcConfig(),
      hiviewConfig: getHiviewConfig(),
      sqlConfig: getSqlConfig(),
      bgSetDialogCfg: getBgSetDialogCfg(),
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
      lldpViewVisible: false,
      needToFitview: false,
      neighborDiscoveryVisible: false,
      interconnectionDeviceVisible: false,
      miniMapInstance: null, // G6.Minimap
      resData: {},
    };
  },

  mounted() {
    this.detectDiscoverySituation();
    this.observerUtil.addResizeListener({
      dom: this.$refs.topoContainer,
      handler: () => this.changeSize(),
    });
    this.initTopo();

    // 2025.12 月以后可以删除下面的13行的注释代码
    // const isFixed = this.$$hiteConfig.topo.config.topoAlarm.fixed;
    // console.log(`☢️ ~ mounted ~ isFixed:`, isFixed)
    // if (!isFixed) {
    //   this.resizeObserver = new ResizeObserver((entries) => {
    //     for (const entry of entries) {
    //       const width = entry.target.getBoundingClientRect().width;
    //       if (this.$refs.topoAlarm) {
    //         this.$refs.topoAlarm.$el.style.width = width + "px";
    //       }
    //     }
    //   });
    //   this.resizeObserver.observe(this.$refs.topoTool.$el);
    // }

    try {
      document.addEventListener(
        "localUpdated",
        (event) => {
          // 监听主题切换， src\views\frame\components\UserPrefer.vue
          if (!this.isEdit) {
            this.initTopo();
          }
        },
        false
      );
    } catch (error) {
      console.error("error", error);
    }
  },

  activated() {
    if (!this.graph) {
      this.initTopo();
    }
    //CRSC-1041 200.12的1/17口启用后，200.17离线样式和链路的疑似离线样式未自动恢复
    this.updateWorkingState();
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
      this.graph.off();
      this.graph = null;
      document.removeEventListener("fullscreenchange", this.fullScreenChange);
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

  updated() { },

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
            this.showGotoDefaultTopo();

            reject();
            return;
          } else {
            this.$refs.errNotice?.close();
          }
          this.resData = data;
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
              data.elements.forEach((element, i) => {
                let deleted = false;
                if (!isVirtualNode(element)) {
                  if (!existedResourceIds.includes(element.resourceId) && element.config?.resourceInfo) {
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
              // 是否包含判断权限
              if (data.authorized) {
                if (data.authorized.authorized) {
                  // 隐藏权限控制框
                  this.$refs.canBeUse.visible = false;
                } else {
                  // 显示权限控制框
                  this.$refs.canBeUse.visible = true;
                  this.changeLoading(false)
                  return;
                }
              } else {
                if (this.$refs.canBeUse) {
                  this.$refs.canBeUse.visible = false;
                }
              }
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
                config: this.config,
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
              resolve(data);
            });
        });
      });
    },

    save(fn, options) {
      const topologySaveData = {
        id: this.currentTopoId,
        config: jsonCopy(getObject(this.config)),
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

      const combos = this.graph.getCombos();
      topologySaveData.elements = topologySaveData.elements.concat(
        combosToServer(combos)
      );

      const edges = this.graph.getEdges();
      topologySaveData.lines = edgesToServer(edges);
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

      this.removeDuplicationResourceWhenSave({topologySaveData});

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
            }
          });
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },

    refreshTopo(options) {
      const currentMode = this.graph.getCurrentMode();
      if (currentMode !== "default") {
        return;
      }
      const params = {...options};

      if (this.config.zoom) {
        params.zoom = this.config.zoom;
      }

      if (this.config.canvasX || this.config.canvasY) {
        params.focus = [this.config.canvasX, this.config.canvasY];
      }

      this.getTopologyData(this.currentTopoId, params);
    },

    // 重新渲染拓扑，用当前数据重新渲染，不会请求接口
    pruneRefreshTopo() {
      const { config } = this;
      const currentTopoData = this.graph.save();

      this.graph.data(currentTopoData);
      this.graph.render();
      this.initialMoving({ config });
      this.initCollapseEdges();
    },

    // 只刷新节点
    refreshNodeOnZoom(args = {}) {
      if (!this.graph) {
        return;
      }

      // isRefreshFloatImg 是否刷新背景
      const { isRefreshFloatImg = false } = args;
      const nodes = this.graph.getNodes();
      nodes.forEach(node => {
        const model = node.getModel();
        const { id, width } = model;

        // 不刷新背景
        if (!isRefreshFloatImg && isFloatImgById(id)) {
          return;
        };

        // 获取节点容器组
        const group = node.getContainer();
        // 获取节点图片
        const imageShape = group.find((shape) => shape.cfg.name === 'node-image-shape');
        const imgSrc = imageShape ? imageShape.attr('img').src : '';
        const { zoom } = this.config;

        // 有空值 return
        if ([imgSrc, zoom].some((val) => val == null)) {
          return;
        }

        // 是否需要使用默认节点图片渲染
        const isNeedUseDefaultNodeImg = needeUseDefaultNodeImg({ zoom, width });
        const isCurrentUsingDefaultImg = imgSrc.includes(nodeDefaultImg);

        // 需要用的 和 当前用的 不相同时，再进行刷新
        if (isNeedUseDefaultNodeImg !== isCurrentUsingDefaultImg) {
          // 刷新节点
          this.graph.refreshItem(node);
          // 如果节点有关联的组合(combo)，也刷新组合
          if (model.comboId) {
            const combo = this.graph.findById(model.comboId);
            if (combo) {
              this.graph.refreshItem(combo);
            }
          }
        }
      });
      // 刷新画布
      this.graph.paint();
    },

    initialMoving(args = {}) {
      const { focus, zoom, config } = args;

      let ratio = null;
      let distance = null;

      if (zoom) {
        ratio = zoom;
      } else if (config.zoom) {
        ratio = config.zoom;
      }

      if (focus) {
        distance = focus;
      } else if (config.canvasX || config.canvasY) {
        distance = [config.canvasX, config.canvasY];
      }

      if (ratio) {
        this.graph.zoom(ratio);
        this.tempCanvasPos.zoom = ratio;
      }

      if (distance) {
        this.graph.translate(distance[0], distance[1]);
        this.tempCanvasPos.canvasX = distance[0];
        this.tempCanvasPos.canvasY = distance[1];
      }
    },

    // 刷新 minimap
    refreshMinimap() {
      this.miniMapInstance?.updateCanvas();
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
      if (this.$refs["topoTool"]) {
        this.$refs["topoTool"].isEdit = false;
        this.$refs["topoTool"].showAddList = false;
        this.$refs["topoTool"].helpVisible = false;
        this.$refs["topoTool"].statisVisible = false;
        this.$refs["topoTool"].showSaveTip = false;
      }
      if (this.$refs["rightAttrBox"]) {
        this.$refs["rightAttrBox"].drawer = false;
      }
      this.deletedNodes = [];
      if (id) {
        this.getTopologyData(id, () => { }).then(() => {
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

        //改变图元大小，组合框没有跟着变bug修改
        this.sortLayerOrder();
      }
    },

    openBgSetDialog() {
      this.bgSetDialogCfg.visible = true;
      this.bgSetDialogCfg.value = this.config.backgroundSet;
    },

    closeBgSetDialog() {
      this.bgSetDialogCfg = getBgSetDialogCfg();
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
      const attrbox = this.$refs["rightAttrBox"]?.$refs;
      if (attrbox && attrbox["floatImgNode"]) {
        this.$refs["rightAttrBox"].toggleVisible(false);
      }

      for (let i = 0; i < imgList.length; i++) {
        if (!imgList[i]) {
          continue;
        }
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
        const src = $getUrlByCode(img);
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
          if (node) {
            node.hide();
            if (!this.isEdit) {
              floatImageTool(this.graph).disableInteract();
            }

            if (isLock) {
              node.lock();
            } else {
              node.unlock();
            }
          }
          this.sortLayerOrder();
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
      const canvas = this.$refs.mountNode?.getElementsByTagName("canvas")[0];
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
          const imgUrl = `background-image: url(${getUrlByCode(backgroundSet.bgImg)});`;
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
          const correctDOM = this.$refs.mountNode?.firstChild;
          if (correctDOM) {
            correctDOM.style.removeProperty("background-image");
          }
          this.$refs.mountNode?.removeAttribute("style");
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
            correctDOM.style.backgroundImage = `url(${getUrlByCode(backgroundSet.bgImg)})`;
            const styleString = correctDOM.getAttribute("style");

            correctDOM.style = styleString + backgroundSet.bgStyle;
            miniMapDom.style.backgroundColor = "";

            // miniMapDom.style.backgroundImage = `url(${getUrlByCode(backgroundSet.bgImg)})`;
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
          const mountNode = document.getElementById(this.mountNodeId);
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
      const sourceModel = source.getModel();
      edge.source = sourceModel.id;
      const targetModel = target.getModel();
      edge.target = targetModel.id;
      this.graph.addItem("edge", edge);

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
    openResourcePerformanceDialog(...args) {
      this.$refs.resourcePerformanceView.openDialog(...args);
    },
    openCurrAlarmDialog(args = {}) {
      const { resourceId, model = {} } = args;
      const { resourceClass } = model;
      let title = '告警信息';
      if (model) {
        if (model.resourceClass === "PhysicalLink") {
          title = '链路告警';
        } else {
          title = '设备告警';
        }
      }
      this.$refs.currAlarmDialog.openDialog(resourceId, {
        alarmLevel: this.alarmLevelToArray(this.config.alarmLevel),
        alarmType: this.config.alarmType,
        title,
        resourceClass,
      });
    },

    /**
     * 将告警级别数字转换为包含该级别及其以上级别的数组
     * 用于设置告警过滤，数字越大级别越高
     * @param {number} alarmLevel - 告警级别 (1-5)
     * @returns {Array<string>} 包含该级别及其以上级别的数组
     */
    alarmLevelToArray(alarmLevel) {
      // 数字越小，告警级别越高，所以高级别应该包含低级别的告警
      const level = Number(alarmLevel);
      if (level < 1 || level > 5) {
        return [];
      }

      return Array.from({ length: 6 - level }, (_, i) => Number(level + i));
    },

    async detectDiscoverySituation() {
      const resourceRes = await resourceService.tree();

      if (resourceRes.status === 200) {
        if (resourceRes.data[0].count === 0) {
          window.localStorage.setItem("noResource", true);
          if(this.$store.getters.userInfo.permissions.includes("resource:discoveryPlan:add")) {
            this.$hiteConfirm("检测到没有资源，是否开始自动发现？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            }).then(() => {
              this.$refs.RightMenuDiscoverEntry.visible = true;
            });
          }
        }
      }
    },

    updateWorkingState() {
      if (!this.isEdit) {
        getTopology(this.currentTopoId).then(res => {
          if (res.status === 200 && res.data) {
            const { elements, lines } = res.data;
            const oldNodes = this.graph.getNodes();
            const oldLines = this.graph.getEdges();

            oldNodes.forEach(oldNode => {
              const oldModelNode = oldNode.getModel();
              const mathchNode = elements.find(item => item.resourceId === oldModelNode.resourceId);
              if (mathchNode && !isNaN(mathchNode.maxLevel)) {
                if (oldModelNode.maxLevel !== mathchNode.maxLevel) {
                  oldNode.update({
                    maxLevel: mathchNode.maxLevel,
                    alarmCount: mathchNode.alarmCount,
                  })
                }
              }
            })

            oldLines.forEach((oldLine) => {
              const oldModelLine = oldLine.getModel();
              const matchLine = lines.find(item => item.resourceId === oldModelLine.resourceId);
              if (matchLine && !isNaN(matchLine.maxLevel)) {
                if (oldModelLine.maxLevel !== matchLine.maxLevel) {
                  oldLine.update({
                    maxLevel: matchLine.maxLevel,
                    alarmCount: matchLine.alarmCount,
                  })
                }
              }
            })
          }

          this.getCurrentTopoAlarmForRightRing();
        })


      }
    },


    showGotoDefaultTopo() {
      if (this.mode !== 'default') {
        return;
      }
      let count = 2;
      const timer = setInterval(() => {
        if (count <= 0) {
          this.gotoDefaultTopo();
          clearInterval(timer);
          return;
        }
        this.$message({
          message: `拓扑图已被删除, ${count} 秒后自动跳转全网拓扑`,
          type: 'warning',
          duration: 1000
        });
        count--;
      }, 1000);
    },
    gotoDefaultTopo() {
      const tree = this.getLeftTree();
      const defaultTopo = tree.treeData.find(item => item.name === "default_topology");
      tree.nodeClick(defaultTopo);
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

          if (from.path === "/topology/index") {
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
  height: calc(100vh - 84px);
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
  padding: 4px;
  background-color: var(--alarm-detail-message-tooltip-bg);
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
      line-height: 20px;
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
