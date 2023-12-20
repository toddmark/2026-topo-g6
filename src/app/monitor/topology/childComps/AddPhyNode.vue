<template>
  <div>
    <hite-dialog
      title="选择资源"
      :visible.sync="visible"
      width="70%"
      height="80%"
    >
      <hite-main-table
        v-if="visible"
        ref="table"
        v-model="tableConfig"
        :page="page"
        @load="queryList"
      >
      </hite-main-table>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="visible = false">取消</hite-button>
        <hite-button type="primary" @click="confirm">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import resourceService from "@/api/cmdb/resourceService";
import ItemVue from "@/views/frame/components/LeftMenu/Item.vue";
export default {
  name: "AddPhyNode",
  props: ["topoConfig", "createNode", "graph"],
  data() {
    return {
      visible: false,
      tableConfig: {
        selectMode: "multi",
        // refresh: {
        //   topics: ""
        // },
        columns: [
          {
            name: "label",
            label: "资源名称",
            width: 120,
          },
          {
            name: "ip",
            label: "管理IP",
            width: 120,
          },
          {
            name: "metaClass",
            label: "资源类型",
            width: 80,
            type: "meta",
          },
          {
            name: "monitorState",
            label: "监控状态",
            width: 120,
            type: "enum",
            enum: "monitor_state",
          },
          {
            name: "workingState",
            label: "运行状态",
            width: 120,
            type: "enum",
            enum: "monitor_working_state",
          },
          {
            name: "description",
            label: "描述",
            width: 120,
          },
        ],
        operation: {
          width: 60,
          actions: [
            // { name: "del", label: "删除", icon: "delete", act: this.delSyslog },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
    };
  },

  mounted() {},

  watch: {
    visible(newVal) {
      if (!newVal) {
        this.page = [];
      }
    },
  },

  methods: {
    queryList(config) {
      const resourceIds = this.graph
        .getNodes()
        ?.filter((item) => item.getModel().resourceId)
        .map((item) => item.getModel().resourceId);
      resourceService.pageResource(config, resourceIds).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      });
    },

    confirm() {
      const checks = this.$refs["table"].getSelection();
      this.visible = false;
      if (checks.length !== 0) {
        const rectSize = Math.ceil(Math.sqrt(checks.length));
        const center = this.graph.getViewPortCenterPoint();
        const graphCenter = this.graph.getCanvasByPoint(center.x, center.y);
        const point = {
          x: center.x - graphCenter.x,
          y: center.y - graphCenter.y,
        };

        const createNodes = [];
        checks.forEach((item, index) => {
          const row = Math.floor(index / rectSize) + 1;
          const col = (index % rectSize) + 1;
          const addModel = {
            resourceClass: item.metaClass,
            resourceId: item.id,
            resourceType: "2",
            label: item.label,
            img: this.__getResourceIcon(item),
          };
          const node = this.createNode(
            {
              x: point.x + 125 * col,
              y: point.y + 100 * row,
            },
            null,
            addModel
          );
          createNodes.push(node);
        });
        createNodes.forEach((item) => {
          const nodeItem = this.graph.findById(item.id);
          nodeItem.setState("selected", true);
        });
      }
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
