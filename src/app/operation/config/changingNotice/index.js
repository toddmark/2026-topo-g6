import noticeMethodService from "@/api/monitor/noticeMethodService";
import { splitString, getArray } from "@/utils/index";

export default {
  name: "ChangingNotice",
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        // refresh: {
        //   topics: "",
        // },
        columns: [
          {
            name: "label",
            label: "方式名称",
            width: 200,
            type: "router",
            router: {
              name: "configChangingNoticeDetail",
              params: "id",
            },
          },
          {
            name: "noticeMethod",
            label: "通讯方式",
            type: "template",
            enum: "notice_method",
            enumMultiple: true,
            width: 270,
          },
          {
            name: "flag",
            label: "标记",
            type: "enum",
            enum: "system_flag",
            width: 80,
            widthFixed: true,
          },
          {
            name: "enable",
            label: "管理状态",
            type: "template",
            options: [
              {
                label: "启用",
                value: true,
              },
              {
                label: "停用",
                value: false,
              },
            ],
            width: 120,
            widthFixed: true,
          },
        ],
        operation: {
          actions: [
            {
              label: "启用",
              icon: "start",
              act: this.changeEnableStatus,
              permission: "configBackup:notice:enable",
              hide: true,
              validate: (row, index) => {
                return row.enable == false && row.flag != "0";
              },
            },
            {
              label: "停用",
              icon: "stop",
              act: this.changeEnableStatus,
              permission: "configBackup:notice:enable",
              hide: true,
              validate: (row, index) => {
                return row.enable == true && row.flag != "0";
              },
            },
            {
              label: "修改",
              icon: "edit",
              act: this.edit,
              permission: "configBackup:notice:edit",
              validate: (row, index) => {
                const ifSyetem = row.flag === "0";
                return ifSyetem || row.enable == false;
              },
            },
            {
              label: "删除",
              icon: "delete",
              act: this.singleDelete,
              permission: "configBackup:notice:del",
              validate: (row, index) => {
                return row.enable == false && row.flag != "0";
              },
            },
          ],
        },
        sort: { column: "updatedTime", order: "desc" },
      },
      page: [],
      noticeMethodMap: new Map(),
    };
  },
  created() {
    this.initNoticeMethodOpts();
  },
  methods: {
    initNoticeMethodOpts() {
      const enumName = "notice_method";
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      const noticeMethodOptions = getArray(dictionaryCache[enumName].options);
      noticeMethodOptions.forEach((opt) => {
        const { value } = opt;
        this.noticeMethodMap.set(value, opt);
      });
    },
    add() {
      this.$toPage({
        name: "configChangingNoticeAdd",
      });
    },
    edit({ id }) {
      this.$toPage({
        name: "configChangingNoticeEdit",
        params: {
          id,
        },
      });
    },
    batchDelete() {
      let selection = this.$refs.table.getSelection();

      if (selection.length == 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }

      selection = selection.filter((sel) => sel.flag == "1");

      if (selection.length === 0) {
        this.$message({
          message: "没有自定义的通知方式，不能进行删除",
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
          const multipleSelection = selection.map((item) => item.id);
          noticeMethodService
            .deleteConfig(multipleSelection.join(","))
            .then((res) => {
              if (res.status === 200) {
                this.$deleteInfo(res.data);
              } else {
                this.$errorTip(res.message);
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
    singleDelete({ id, flag }) {
      if (flag == "0") {
        this.$message({
          message: "只能删除自定义的通知方式",
          type: "warning",
        });
        return;
      }

      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        noticeMethodService
          .deleteConfig([id])
          .then((res) => {
            if (res.status === 200) {
              this.$deleteInfo(res.data);
              this.$refs.table.reloadData();
            } else {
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
    changeEnableStatus(row) {
      return noticeMethodService.enableConfig(row.id).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: row.enable == 1 ? "停用成功" : "启用成功",
            type: "success",
          });
          this.$refs.table.reloadData();
        } else {
          this.$errorTip(
            (row.enable == 1 ? "停用失败：" : "启用失败：") + res.message
          );
        }
      });
    },
    loadPage(config) {
      const model = JSON.parse(JSON.stringify(config));
      model.noticeType = "configUpdate";

      return noticeMethodService.queryConfigList(model).then((res) => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getEnableColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    refresh() {
      this.$refs.table.reloadData();
    },
    noticeMethod2CN({ noticeMethod }) {
      const noticeMethodArray = splitString({ data: noticeMethod });
      const CN = noticeMethodArray
        .map((value) => {
          if (this.noticeMethodMap.has(value)) {
            return this.noticeMethodMap.get(value).label;
          } else {
            return value;
          }
        })
        .join(",");

      return CN;
    },
  },
};
