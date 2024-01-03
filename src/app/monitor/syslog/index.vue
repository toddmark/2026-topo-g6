<template>
  <div class="container trap-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryList"
        >
          <template #headers>
            <hite-button type="primary" @click="batchDelTrap">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script>
import syslogSettingService from "@/api/monitor/syslogSettingService.js";
import { syslogLevel, syslogType } from "../moSetting/syslogSetting/constant";

export default {
  name: "trap",
  components: {},
  computed: {},
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        // refresh: {
        //   topics: ""
        // },
        columns: [
          {
            name: "resourceLabel",
            label: "资源名称",
            width: 100,
            type: "router",
            router: { name: "syslogDetail", params: "id" },
          },
          {
            name: "ip",
            label: "管理IP",
            width: 120,
            type: "router",
          },
          {
            name: "resourceClass",
            label: "资源类型",
            width: 100,
            type: "enum",
          },
          {
            name: "collectTime",
            label: "接收时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
          {
            name: "type",
            label: "类型",
            width: 100,
            type: "enum",
            options: syslogType.map((item, index) => ({ value: index, label: item })),
          },
          {
            name: "level",
            label: "等级",
            width: 100,
            type: "enum",
            options: syslogLevel.map((item, index) => ({ value: index, label: item })),
          },
          {
            name: "content",
            label: "内容",
            width: 200,
          },
        ],
        operation: {
          width: 60,
          actions: [
            { name: "del", label: "删除", icon: "delete", act: this.delSyslog },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      multipleSelection: [],
      syslogLevel,
      syslogType,
    };
  },
  created() {},
  methods: {
    queryList(config) {
      syslogSettingService.syslogList(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      });
    },
    delSyslog(row) {
      this.$confirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          syslogSettingService.deleteSyslog([row.id]).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
              // this.$message({
              //   message: "删除失败:" + res.message,
              //   type: "error",
              // });
              this.$errorTip("删除失败:" + res.message);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    },
    batchDelTrap() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      this.$confirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.multipleSelection = selection.map((item) => item.id);
        syslogSettingService
          .deleteSyslog(this.multipleSelection)
          .then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
              // this.$message({
              //   message: "删除失败:" + res.message,
              //   type: "error",
              // });
              this.$errorTip("删除失败:" + res.message);
            }
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      });
    },
  },
};
</script>

<style lang="scss">
.trap-container {
}
</style>
