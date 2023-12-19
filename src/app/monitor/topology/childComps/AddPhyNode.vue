<template>
  <div>
    <hite-dialog title="选择资源" :visible.sync="visible" width="70%" height="80%">
      <hite-main-table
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
export default {
  name: "AddPhyNode",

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
            name: "ip",
            label: "IP",
            width: 120,
            type: "router",
            router: { name: "syslogDetail", params: "id" },
          },
          {
            name: "metaClass",
            label: "等级",
            width: 80,
            type: "meta",
          },
          {
            name: "type",
            label: "类型",
            width: 120,
            type: "enum",
          },
          {
            name: "collectTime",
            label: "接收时间",
            type: Date,
            width: 180,
            widthFixed: true,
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

  methods: {
    queryList(config) {
      resourceService.pageResource(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      });
    },
    confirm() {},
  },
};
</script>

<style lang="scss" scoped>
</style>
