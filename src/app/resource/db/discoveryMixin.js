import discoveryDialog from "@/app/discovery/quick/dialog.vue";
import {getArray} from "@/utils/index.js";

export default {
  components: {
    discoveryDialog
  },
  data() {
    return {
      discovery: {
        visible: false,
        plan: {},
        disableItems: {},
      },
    }
  },
  methods: {
    hasDiscovery(metaName, isRow) {
      //权限控制
      const permissions = this.$store.getters.permissions
      if (permissions) {
        if (!permissions.includes(`cmdb:resource:${metaName}:discover`)) {
          return false;
        }
      }
      //TODO 暂时去除左侧树上的ipDevice和unknownSwitch的发现操作，待NMS2-2489确定后再修改
      if (isRow) {
        if (metaName === "ipDevice" || metaName === 'unknownSwitch') {
          return true;
        }
      }
      return !this.__isMeta(metaName, 'Link') && !this.__isMeta(metaName, 'Subnet') && !this.__isMeta(metaName, 'device');
    },
    renderNode(h, {node, data, store}) {
      let res = (
        <span class="custom-tree-node">
          <span>{data.label} ({data.count})</span>
          <span class="node-btns">
          </span>
        </span>
      );
      if (this.hasDiscovery(data.name)) {
        res = (
          <span class="custom-tree-node">
            <span>{data.label} ({data.count})</span>
            <span class="node-btns">
              <i style="width: 28px;height: 32px;padding: 4px 2px;" class="iconfont" title="发现"
                 on-click={(e) => this.openMetaDiscovery(e, data)}>&#xe67b;</i>
            </span>
          </span>
        );
      } else {
      }
      return res;
    },
    metaDiscoveryLabel(metaName){
      let meta = this.__getMetaClass(metaName);
      if(!meta){
        return metaName;
      }
      let label = "[";
      if (meta.parent !== "Resource") {
        label = label + this.__getMetaLabel(meta.parent) + "-";
      }
      label = label + meta.label + "]"
      return label;
    },
    openMetaDiscovery(e, data) {
      this.discovery.plan.label = this.metaDiscoveryLabel(data.name);
      this.discovery.plan.ipRanges = [];
      this.discovery.plan.method = "direct";
      //TODO 待NMS2-2489确定后，可能需要修改
      if (data.name === "ipDevice" || data.name === "unknownSwitch") {
        this.discovery.plan.meta = "all";
      } else {
      this.discovery.plan.meta = "custom";
      this.discovery.plan.metaClasses = [data.name];
      }

      const children = getArray(data.children);

      if (children.length) {
        this.discovery.disableItems = {};
      } else {
        this.discovery.disableItems = {
          meta: true,
          metaClasses: true,
          excludeMetaClasses: true,
        };
      }

      this.discovery.mode = "free";
      this.discovery.visible = true;
    },
    openBatchResourceDiscovery(metaName){
      let selection = this.$refs.table.getSelection();
      if (selection.length === 0) {
        this.$message({
          message: '请至少选择一条记录，再批量刷新',
          type: 'warning'
        });
        return;
      }
      this.discovery.plan.label = this.metaDiscoveryLabel(metaName);
      this.discovery.plan.ipRanges = selection.map(row=>row.ip);
      this.discovery.plan.method = "refresh";
      if (metaName === "ipDevice" || metaName === "unknownSwitch") {
        this.discovery.plan.meta = "all";
      } else {
        this.discovery.plan.meta = "custom";
        this.discovery.plan.metaClasses = [metaName];
      }
      this.discovery.mode = "static";
      this.discovery.visible = true;
    },
    openResourceDiscovery(row) {
      this.discovery.plan.label = row.label;
      this.discovery.plan.ipRanges = [row.ip];
      this.discovery.plan.method = "refresh";
      if (row.metaClass === "ipDevice" || row.metaClass === "unknownSwitch") {
        this.discovery.plan.meta = "all";
      } else {
        this.discovery.plan.meta = "custom";
        this.discovery.plan.metaClasses = [row.metaClass];
      }
      this.discovery.mode = "static";
      this.discovery.visible = true;
    },
    closeDiscovery(id) {
      this.discovery.visible = false;
      this.discovery.plan = {};
      if (id != null) {
        this.$toPage({name: "discoveryRecordDetail", params: {id: id}});
      }
    },
    validateDiscovery(data) {
      return this.hasDiscovery(data.metaClass,true);
    },
  },
};
