import PositionTooltip from "@/app/components/positionTooltip/index.vue";
import MonitorStatusDialog from "@/app/components/ip/monitor/statusDialog/index.vue";
import { SOURCE_IP } from "@/app/components/ip/monitor/statusTable/utils/config";
import { getMonitorStatusDialogCfg } from "@/app/components/ip/monitor/statusDialog/utils/config";
import ToolsDialog from "@/app/components/protocols/toolsDialog/index.vue";
import {
  getDefaultConfig,
  name2Config,
} from "@/app/components/protocols/utils/config";
import ScanBtn from "../scanBtn/index.vue";
import IpAllocateDialog from "../ipAllocateDialog/index.vue";
import Description from "../description/index.vue";
import OfflineTimeSelect from "../offlineTimeSelect/index.vue";
import { allocate } from "../ipAllocateDialog/utils/request";
import {
  getGroupName,
  formatDuration,
  isShowLastType,
  getIpStatusValue,
  getIsUsed,
} from "./utils/index";
import {
  ONLINE_STATUS,
  OFFLINE_STATUS,
  UNKNOWN_STATUS,
  NEVER_ONLINE_STATUS,
  getIpAllocateDialogConfig,
} from "./utils/config";
import { querySubnetIp } from "./utils/request";
import { ACCESS } from "../ipAccessTag/utils/constant";
import { BINDING } from "../ipBindingTag/utils/constant";

export default {
  name: "Checkerboard",
  components: {
    ScanBtn,
    PositionTooltip,
    IpAllocateDialog,
    Description,
    ToolsDialog,
    MonitorStatusDialog,
    OfflineTimeSelect,
  },
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
    ifOpenAutoScan: {
      type: Boolean,
      default: false,
    },
    isUseLoading: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      SOURCE_IP,
      ipList: [],
      counts: {
        online: { used: 0, unused: 0 },
        offline: { used: 0, unused: 0 },
        unknown: { used: 0, unused: 0 },
      },
      ONLINE_STATUS,
      OFFLINE_STATUS,
      UNKNOWN_STATUS,
      NEVER_ONLINE_STATUS,
      groupName: getGroupName(),
      loading: false,
      form: {
        isShowNeverUsed: false,
        durationDays: 1,
      },
      ipAllocateDialogConfig: getIpAllocateDialogConfig(),
      contextMenuItem: null,
      menuProps: {
        visible: false,
        x: 0,
        y: 0,
        ipData: null,
        isShowCancelAllocate: false,
      },
      monitorStatusDialogCfg: getMonitorStatusDialogCfg(),
      act: getDefaultConfig(),
      ACCESS,
      BINDING,
    };
  },
  computed: {
    subnet() {
      return this.node.subnet;
    },
    subNetPrefix() {
      if (!this.subnet) return "";

      const flag = ".0/";
      const flagIndex = this.subnet.indexOf(flag);

      if (flagIndex > -1) {
        return this.subnet.slice(0, flagIndex);
      } else {
        return "";
      }
    },
    subNetGroup() {
      return this.groupName.map((item) => {
        const { start, end } = item;

        return {
          label: `${this.subNetPrefix}.${start}-${end}`,
          id: `${start}-${end}`,
        };
      });
    },
    finalLoading() {
      return this.loading && this.isUseLoading;
    },
  },
  created() {
    this.querySubnetIp();
  },
  mounted() {
    // 添加点击其他地方时关闭菜单的事件监听
    document.addEventListener("click", this.handleOutsideClick);
  },
  beforeDestroy() {
    // 组件销毁时移除事件监听
    document.removeEventListener("click", this.handleOutsideClick);
  },
  methods: {
    formatDuration,
    isShowLastType,
    getIpStatusValue({ data }) {
      return getIpStatusValue({ data, vm: this });
    },
    async querySubnetIp() {
      this.loading = true;

      const { ipList, counts } = await querySubnetIp({
        data: { subnet: this.subnet },
        vm: this,
      });

      this.ipList = ipList;
      this.counts = counts;

      this.loading = false;
    },
    reload() {
      console.log("checkerboard reload");
      this.querySubnetIp();
    },
    getItemClass(item) {
      const itemClass = {};

      // 在线
      if (item.ipStatus === this.ONLINE_STATUS) {
        itemClass["ip-address-status-item-online"] = true;
      } else if (
        [this.OFFLINE_STATUS, this.NEVER_ONLINE_STATUS].includes(item.ipStatus)
      ) {
        // 从未在线过也是离线
        itemClass["ip-address-status-item-offline"] = true;
      } else if (item.ipStatus === this.UNKNOWN_STATUS) {
        itemClass["ip-address-status-item-unknown"] = true;
      }

      return itemClass;
    },
    getItemUsedClass(item) {
      const itemClass = {};
      const { _used } = item;
      // 判断是否已分配
      if (_used) {
        itemClass["ip-address-status-item-used-truely"] = true;
      }

      return itemClass;
    },
    getItemWhitelistedClass(item) {
      const itemClass = {};
      const { ipAccess } = item;

      if (ipAccess === ACCESS) {
        itemClass["ip-address-status-item-whitelisted-truely"] = true;
      }

      return itemClass;
    },
    getIpAddressStatusItemContainerCls({ data, index }) {
      const { isShowNeverUsed, durationDays } = this.form;
      const start = index === 0;
      const end = index === 255;
      const isStartOrEnd = start || end;
      const isUsed = getIsUsed({ data, isShowNeverUsed, durationDays });
      const isEverOnline = isUsed && this.form.isShowNeverUsed;

      return {
        "ip-address-status-item-container": true,
        "ip-address-status-item-container__ever-online":
          (isStartOrEnd && isShowNeverUsed) || isEverOnline,
      };
    },
    getTooltipIpStatusCls(item) {
      const className = [];
      const { ipStatus } = item;

      if (ipStatus === this.ONLINE_STATUS) {
        className.push("tooltip-form-value-green");
      } else if (
        [this.OFFLINE_STATUS, this.NEVER_ONLINE_STATUS].includes(ipStatus)
      ) {
        // 从未在线过也是离线
        className.push("tooltip-form-value-offline");
      } else if (ipStatus === this.UNKNOWN_STATUS) {
        className.push("tooltip-form-value-unknown");
      }

      return className;
    },
    showContextMenu({ e, item }) {
      // 阻止默认右键菜单
      e.preventDefault();

      this.contextMenuItem = item;

      // 显示自定义菜单
      this.menuProps.visible = true;
      this.menuProps.x = e.clientX;
      this.menuProps.y = e.clientY;
      this.menuProps.isShowCancelAllocate = item._used;
    },
    handleOutsideClick() {
      // 点击其他地方时隐藏菜单
      this.menuProps.visible = false;
    },
    async openIpAllocateDialog() {
      this.ipAllocateDialogConfig.visible = true;
      this.ipAllocateDialogConfig.list = [this.contextMenuItem];
    },
    closeIpAllocateDialog() {
      this.ipAllocateDialogConfig.visible = false;
    },
    async handleCancelAllocate() {
      const { action } = await this.$commonHiteConfirm({ text: "确认取消分配吗?" });
      if (action === "cancel") return;

      const { ip } = this.contextMenuItem;
      const data = {
        bizBusiness: "",
        bizDepartment: "",
        bizUser: "",
        bizLabel: "",
        bizType: "",
        bizLocation: "",
        bizComment: "",
        ip,
      };
      this.loading = true;
      const { result, message } = await allocate([data]);
      this.loading = false;

      if (result) {
        this.$success(`IP取消分配成功`);
      } else {
        this.$errorTip(`IP取消分配失败:${message}`);
      }
    },
    openPingDialog() {
      const toolName = "ping";
      const config = name2Config(toolName);
      if (!config) return;

      config.params.ipAddress = this.contextMenuItem.ip;
      config.tool.label = "Ping测试";
      config.visible = true;
      this.act = config;
    },
    changeNeverUsed() {
      if (this.form.isShowNeverUsed) {
        const { isShowNeverUsed, durationDays } = this.form;
        const isSomeNeverOnline = this.ipList.slice(1, -1).some((item) => {
          const isUnused = !getIsUsed({
            data: item,
            isShowNeverUsed,
            durationDays,
          });
          return isUnused;
        });

        if (this.ipList.length > 0 && !isSomeNeverOnline) {
          this.$warn("当前子网没有未使用过的IP");
        }
      }
    },
    openMonitorStatusDialog({ data }) {
      this.monitorStatusDialogCfg.visible = true;
      this.monitorStatusDialogCfg.ip = data.ip;
    },
    closeMonitorStatusDialog() {
      this.monitorStatusDialogCfg = getMonitorStatusDialogCfg();
    },
    start() {
      this.$emit("start");
    },
  },
};
