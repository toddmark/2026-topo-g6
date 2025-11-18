<template>
  <div>
    <hite-dialog
      class="common-dialog downLink-dialog"
      key="downLinkDialog"
      :visible.sync="config.visible"
      title="互联设备"
      width="80%"
      top="7vh"
      :show-close="true"
      @close="dialogCloseHandler"
    >
      <div class="dialog-wrapper" v-loading="config.loading">
        <TopoBox
          v-if="config.visible && !config.loading"
          ref="topoBox"
          show-create-link-btn
          :data="config.topoData"
          :layoutMap="config.layoutMap"
          :initParams="config.initParams"
          :labelColor="config.labelColor"
          :backgroundSet="config.backgroundSet"
          @afterFirstLayout="afterFirstLayout"
          @toolClick="handleToolClick"
        />
      </div>
    </hite-dialog>

    <hite-dialog
      class="common-dialog link-dialog"
      key="linkDialog"
      :visible.sync="linkDialog.visible"
      title="链路"
      width="65%"
      top="9vh"
      :show-close="true"
      @close="closeLinkDialog"
    >
      <main class="content">
        <!-- <hite-button class="batch-create-link-btn" @click="batchCreateLink"
          >批量生成链路</hite-button
        > -->
        <hite-static-table
          ref="linkTable"
          class="link-table"
          :config="linkTableConfig"
          :value="linkDialog.list"
        >
        </hite-static-table>
      </main>
      <span slot="footer" class="dialog-footer">
        <hite-button @click="closeLinkDialog">关闭</hite-button>
      </span>
    </hite-dialog>
  </div>
</template>
<script>
import TopoBox from "@/app/components/topoBox/index.vue";
import resourceService from "@/api/cmdb/resourceService";
import { executeAnimation } from "@/app/components/topoBox/utils/index";
import { getArray, getObject } from "@/utils/index";
import { queryDownLinkTopology } from "../../mainTopo/utils/request";
import { getDownLinkConfig } from "../../mainTopo/utils/config";
import { nodesToG6, edgesToG6 } from "../../mainTopo/utils/index";
import {
  getLayoutMap,
  getDefaultLinkDialog,
  getLinkTableConfig,
  getDefaultCreateLinkDialog,
} from "../../mainTopo/utils/config";
import { getDefaultColor } from "../../g6Assets/utils";

export default {
  name: "DownLinkDialog",
  components: { TopoBox },
  props: {
    id: {
      type: [Number, String],
      default: "",
    },
    model: {
      type: Object,
      default: () => ({}),
    },
    topoConfig: {
      type: Object,
      default: () => ({}),
    },
  },
  created() {
    this.init();
  },
  data() {
    const linkTableConfig = getLinkTableConfig();
    linkTableConfig.operation = {
      width: 80,
      actions: [
        {
          label: "生成链路",
          icon: "&#xe6a0",
          act: this.createLink,
        },
      ],
    };
    return {
      config: getDownLinkConfig(),
      linkDialog: getDefaultLinkDialog(),
      linkTableConfig,
      createLinkDialog: getDefaultCreateLinkDialog(),
      alarmLevel: this.__getTopoAlarmLevel(),
    };
  },
  methods: {
    async init() {
      this.config.visible = true;
      this.config.loading = true;

      const data = { id: this.id };

      let { nodeList, linkList } = await queryDownLinkTopology(data, this);

      linkList = linkList.filter((link) => link.toId != null); // 没有toId隐藏

      if (nodeList.length === 0) {
        this.dialogCloseHandler();
        return this.$warn("未发现下挂设备");
      }

      const topoData = {
        edges: edgesToG6(linkList, this.alarmLevel),
        nodes: nodesToG6(nodeList),
      };

      this.config.topoData = topoData;
      this.config.model = this.model;
      this.config.layoutMap = getLayoutMap(topoData);
      this.config.initParams = {
        layout: this.config.layoutMap.dagre,
        fitView: true,
        fitViewPadding: 20,
      };
      this.config.labelColor = this.model?.style?.text?.color;
      if (['#000000', '#ffffff'].includes(this.config.labelColor)) {
        this.config.labelColor = getDefaultColor();
      }
      this.config.backgroundSet = this.topoConfig.backgroundSet;
      this.config.loading = false;
    },
    dialogCloseHandler() {
      this.config.visible = false;
      this.$emit("close");
    },
    afterFirstLayout() {
      const { topoBox } = this.$refs;
      const { topo } = topoBox.$refs;
      const { graph } = topo.G6UtilIns;

      const { ip } = this.model;
      const target = graph.findById(ip);

      if (target) {
        // 精确点击
        target.setState("selected", true);
        executeAnimation({ node: target, graph });
      }
    },
    getFilteredEdges() {
      const topoData = getObject(this.config.topoData);
      const edges = getArray(topoData.edges);
      const list = edges.filter((edge) => edge._id == null);

      return list;
    },
    closeLinkDialog() {
      const originalList = this.getFilteredEdges();

      console.log(originalList.length, this.linkDialog.list.length);

      // 判断有操作导致列表数据变化
      if (
        originalList.length > 0 &&
        originalList.length !== this.linkDialog.list.length
      ) {
        this.refresh();
      }

      this.linkDialog = getDefaultLinkDialog();
    },
    handleToolClick(params = {}) {
      const { type } = params;

      if (type === "createLink") {
        const list = this.getFilteredEdges();

        if (list.length === 0) {
          return this.$warn("暂无数据!");
        }

        this.linkDialog.visible = true;
        this.linkDialog.list = list;
      }
    },
    refresh() {
      this.config = getDownLinkConfig();
      this.$nextTick(() => this.init());
    },
    fastLink(params = {}) {
      const { data } = params;
      const queryData = {
        fromId: this.id,
        data: data.map((item) => {
          const _data = { ...item._data };

          ["fromIndex", "toIndex"].forEach((key) => {
            if (_data[key] != null) {
              _data[key] = Number(_data[key]);
            }
          });

          return _data;
        }),
      };

      return resourceService.fastLink(queryData).then((res) => {
        if (res.status === 200) {
          const indexList = getArray(res.data);
          const deletedIdsMap = new Map(); // store deleted id

          indexList.map((index) => {
            const item = data[index];
            deletedIdsMap.set(item._uuId, true);
          });

          // filter deleted item
          this.linkDialog.list = this.linkDialog.list.filter(
            (item) => !deletedIdsMap.has(item._uuId)
          );
        }

        return res;
      });
    },
    batchCreateLink() {
      this.$hiteConfirm("确认生成链路吗？", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
      })
        .then(() => {
          const selection = this.$refs.linkTable.getSelection();
          this.fastLink({ data: selection }).then((res) => {
            if (res.status === 200) {
              const indexList = getArray(res.data);
              const total = selection.length;
              const successCount = indexList.length;
              const failCount = total - successCount;
              let message = `操作${total}条数据，成功${successCount}条`;

              if (failCount > 0) {
                message += `，失败${failCount}条`;
              }

              if (successCount > 0) {
                this.refreshTopo();
              }

              this.$success(message);
            }
          });
        })
        .catch((err) => {});
    },
    createLink(row) {
      this.$hiteConfirm("确认生成链路吗？", "提示", {
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
      })
        .then(() => {
          this.fastLink({ data: [row] }).then((res) => {
            if (res.status === 200) {
              const indexList = getArray(res.data);

              if (indexList.length > 0) {
                this.$success("操作成功");
                this.refreshTopo();
              } else {
                this.$error("操作失败");
              }
            }
          });
        })
        .catch((err) => {});
    },
    refreshTopo() {
      // 生成链路是异步入库，所以等两秒再刷新拓扑图
      // 后续如果接口支持同步更新，那么可以去掉定时器
      setTimeout(() => {
        this.$emit("refreshTopo");
      }, 2000);
    },
  },
};
</script>
<style lang="scss" scoped>
.downLink-dialog {
  ::v-deep {
    .el-dialog {
      height: 86vh;
      display: flex;
      flex-direction: column;
      .el-dialog__header {
        min-height: 36px;
      }
      .el-dialog__body {
        flex: 1;
        .dialog-wrapper {
          height: 100%;
          padding: 0;
        }
      }
    }
  }
}
.link-dialog {
  .content {
    padding: 16px 24px 8px;
  }
}
.batch-create-link-btn {
  height: 32px;
}
.link-table {
  margin-top: 10px;
}
</style>
