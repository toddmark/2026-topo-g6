import discoveryDialog from "@/app/discovery/quick/dialog.vue";
import deviceRefresh from "@/app/monitor/topology/childComps/deviceRefresh/index.vue";
import ResultDialog from "@/app/components/discover/resultDialog/index.vue";
import { getResultCfg } from "./utils/config";

export default {
  components: {
    discoveryDialog,
    deviceRefresh,
    ResultDialog,
  },
  data() {
    return {
      discovery: {
        visible: false,
        plan: {},
        disableItems: {},
        hideMap: {
          label: true,
          importMode: true,
          method: true,
          depthLimit: true,
          excludeIpRanges: true,
          meta: true,
          excludeMetaClasses: true,
          topologyList: true,
        },
      },
      resultCfg: getResultCfg(),
    };
  },
  methods: {
    hasDiscovery(metaName) {
      //权限控制
      const permissions = this.$store.getters.permissions;
      if (permissions) {
        if (!permissions.includes(`cmdb:resource:${metaName}:discover`)) {
          return false;
        }
      }
      //ipDevice和unknownSwitch特殊处理，
      const specialMeta = ["snmpDevice", "ipDevice", "unknownSwitch"];
      if (specialMeta.includes(metaName)) {
        return true;
      }

      return (
        !this.__isMeta(metaName, "Link") &&
        !this.__isMeta(metaName, "Subnet") &&
        !this.__isMeta(metaName, "device") &&
        !this.__isMeta(metaName, "database") &&
        !this.__isMeta(metaName, "middleware") &&
        !this.__isMeta(metaName, "Kafka") &&
        !this.__isMeta(metaName, "Mosquitto")
      );
    },
    renderNode(h, { node, data, store }) {
      let res = (
        <span class="custom-tree-node">
          <span>
            {data.label} ({data.count})
          </span>
          <span class="node-btns"></span>
        </span>
      );
      if (this.hasDiscovery(data.name)) {
        res = (
          <span class="custom-tree-node">
            <span>
              {data.label} ({data.count})
            </span>
            <span class="node-btns">
              <i
                style="width: 28px;height: 32px;padding: 4px 2px;color: #39ADFF;"
                class="iconfont"
                title="刷新"
                on-click={(e) => this.openMetaDiscovery(e, data)}
              >
                &#xe680;
              </i>
            </span>
          </span>
        );
      } else {
      }
      return res;
    },
    metaDiscoveryLabel(metaName) {
      let meta = this.__getMetaClass(metaName);
      if (!meta) {
        return metaName;
      }
      let label = "[";
      if (meta.parent !== "Resource") {
        label = label + this.__getMetaLabel(meta.parent) + "-";
      }
      label = label + meta.label + "]";
      return label;
    },
    openMetaDiscovery(e, data) {
      this.discovery.plan.label = this.metaDiscoveryLabel(data.name);
      this.discovery.plan.ipRanges = [];
      this.discovery.plan.method = "refresh";
      this.discovery.plan.meta = "custom";
      this.discovery.plan.metaClasses = [data.name];
      this.discovery.plan.discoverLink = 1;
      this.discovery.plan.terminalLink = 1;

      const isPlc = this.__isMeta(data.name, "plc");

      // plc资源刷新时，开启profinet扫描
      if (isPlc) {
        this.discovery.plan.profinetScan = 1;
      }

      //增加特殊参数，用于对未知设备和未知交换机进行识别
      if (
        data.name === "ipDevice" ||
        data.name === "unknownSwitch" ||
        data.name === "etherSwitch"
      ) {
        this.discovery.plan.flushMetaClass = true;
      }

      this.discovery.disableItems = {
        meta: true,
        metaClasses: true,
        excludeMetaClasses: true,
      };

      this.discovery.mode = "free";
      this.discovery.visible = true;
    },
    openBatchResourceDiscovery(metaName) {
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条记录，再批量刷新",
          type: "warning",
        });
        return;
      }
      this.discovery.plan.label = this.metaDiscoveryLabel(metaName);
      this.discovery.plan.ipRanges = selection.map((row) => row.ip);
      this.discovery.plan.method = "refresh";
      this.discovery.plan.meta = "custom";
      this.discovery.plan.metaClasses = [metaName];
      this.discovery.plan.discoverLink = 1;
      this.discovery.plan.terminalLink = 1;
      this.discovery.plan.profinetScan = 0;

      const isPlc = this.__isMeta(metaName, "plc");

      // plc资源刷新时，开启profinet扫描
      if (isPlc) {
        this.discovery.plan.profinetScan = 1;
      }

      //增加特殊参数，用于对未知设备和未知交换机进行识别
      if (
        metaName === "ipDevice" ||
        metaName === "unknownSwitch" ||
        metaName === "etherSwitch"
      ) {
        this.discovery.plan.flushMetaClass = true;
      }

      this.discovery.mode = "static";
      this.discovery.visible = true;
    },
    openResourceDiscovery(row) {
      this.discovery.plan.label = row.label || row.ip;
      this.discovery.plan.ipRanges = [row.ip];
      this.discovery.plan.method = "refresh";
      this.discovery.plan.meta = "custom";
      this.discovery.plan.metaClasses = [row.metaClass];
      this.discovery.plan.discoverLink = 1;
      this.discovery.plan.terminalLink = 1;
      this.discovery.plan.profinetScan = 0;

      const isPlc = this.__isMeta(row.metaClass, "plc");

      // plc资源刷新时，开启profinet扫描
      if (isPlc) {
        this.discovery.plan.profinetScan = 1;
      }

      //增加特殊参数，用于对未知设备和未知交换机进行识别
      if (
        row.metaClass === "ipDevice" ||
        row.metaClass === "unknownSwitch" ||
        row.metaClass === "etherSwitch"
      ) {
        this.discovery.plan.flushMetaClass = true;
      }

      this.discovery.mode = "static";
      this.discovery.visible = true;
    },
    closeDiscovery(id) {
      this.discovery.visible = false;
      this.discovery.plan = {};
      if (id != null) {
        this.openResultDialog({ id });
      }
    },
    openResultDialog({ id }) {
      this.resultCfg.visible = true;
      this.resultCfg.id = id;
    },
    closeResultDialog() {
      this.resultCfg = getResultCfg();
    },
    validateDiscovery(data) {
      return this.hasDiscovery(data.metaClass, true);
    },
    openDeviceRefresh(row) {
      // 由于默认从拓扑进入，所以需要处理兼容数据
      const model = {
        config: {
          resourceInfo: { ...row },
        },
        resourceId: row.id,
      };
      this.$refs.deviceRefresh.showDialog(model);
    },
  },
};
