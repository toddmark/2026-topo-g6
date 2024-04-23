import northInterfaceService from "@/api/dev/northInterfaceService";
import { getTableConfig, getDefaultHistoryDialog } from "./utils/config";

export default {
  data() {
    const defaultHistoryDialog = getDefaultHistoryDialog();
    defaultHistoryDialog.tableConfig.operation = {
      actions: [
        {
          label: "删除",
          icon: "delete",
          act: this.singleDelHistory,
        },
      ],
    };

    return {
      tableConfig: {
        ...getTableConfig(),
        operation: {
          actions: [
            {
              label: "启用",
              icon: "start",
              act: this.changeState,
              hide: true,
              validate: (row, index) => {
                return row.state == false;
              },
            },
            {
              label: "停用",
              icon: "stop",
              act: this.changeState,
              hide: true,
              validate: (row, index) => {
                return row.state == true;
              },
            },
            {
              name: "edit",
              label: "发送记录",
              icon: "&#xe633",
              act: this.openHistory,
              // validate: (row, index) => {
              //   return row.state == false;
              // },
            },
            {
              name: "edit",
              label: "编辑",
              icon: "edit",
              act: this.edit,
              validate: (row, index) => {
                return row.state == false;
              },
            },
            {
              label: "删除",
              icon: "delete",
              act: this.singleDel,
              validate: (row, index) => {
                return row.state == false;
              },
            },
          ],
        },
      },
      page: [],
      historyDialog: defaultHistoryDialog,
    };
  },
  created() {},
  methods: {
    getTableList(config) {
      northInterfaceService.queryOutboundList(config).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getTramAlarmStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    getHistoryStateColor(status) {
      if (status === "1") {
        return "green-column";
      } else if (status === "2") {
        return "red-column";
      }
    },
    changeState(row) {
      const { id, state } = row;
      const params = { id, state: !state };
      northInterfaceService.editOutbound(params).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: params.state ? "启用成功" : "停用成功",
            type: "success",
          });
          this.$refs.table.reloadData();
        } else {
          this.$errorTip(
            (params.state ? "启用失败：" : "停用失败：") + res.message
          );
        }
      });
    },
    openHistory(row) {
      const { id } = row;
      this.historyDialog.form.outboundId = id;
      this.historyDialog.visible = true;
    },
    closeHistory() {
      this.historyDialog = getDefaultHistoryDialog();
    },
    queryHistoryList(config) {
      const model = JSON.parse(JSON.stringify(config));
      model.filters = this.__andFilter(
        model.filters,
        "outboundId",
        "EQ",
        this.historyDialog.form.outboundId
      );

      this.historyDialog.loading = true;

      northInterfaceService
        .queryRecordList(model)
        .then((res) => {
          if (res.status == 200) {
            this.historyDialog.page = res.data.rows;
            this.historyDialog.tableConfig.total = res.data.total;
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.historyDialog.loading = false;
        });
    },
    edit({ id }) {
      this.$toPage({
        name: "northInterfaceEdit",
        params: {
          id,
        },
      });
    },
    add() {
      this.$toPage({ name: "northInterfaceAdd" });
    },
    batchDel() {
      const selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.multipleSelection = selection.map((item) => item.id);
          northInterfaceService
            .deleteOutbound(this.multipleSelection)
            .then((res) => {
              if (res.status === 200) {
                this.$deleteInfo(res.data);
                this.$refs.table.reloadData();
              } else {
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
    singleDel(row) {
      if (row.enable) {
        this.$message({
          message: "启用状态，不能删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          northInterfaceService.deleteOutbound([row.id]).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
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
    batchDelHistory() {
      const selection = this.$refs.historyTable.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.multipleSelection = selection.map((item) => item.id);
          northInterfaceService
            .deleteRecord(this.multipleSelection)
            .then((res) => {
              if (res.status === 200) {
                this.$deleteInfo(res.data);
                this.$refs.historyTable.reloadData();
              } else {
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
    singleDelHistory(row) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          northInterfaceService.deleteRecord([row.id]).then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.historyTable.reloadData();
            } else {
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
  },
};
