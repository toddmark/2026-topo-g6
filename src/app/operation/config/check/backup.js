import configBackupRecordService from "@/api/operation/configBackupRecordService";
import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { getString } from "@/utils/index";

export default {
  name: "ConfigList",
  components: { MonacoEditor },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        showIndex: true,
        columns: [{ name: "label", label: "配置名称", width: 120 }],
        operation: {
          width: 55,
          actions: [
            {
              label: "设为基线",
              icon: "&#xe6c0",
              act: this.setAsBaseLine,
              permission: "configBackup:resource:edit",
              validate: (row, index) => {
                return Boolean(row.baseline) === false;
              },
            },
          ],
        },
      },
      data: [],
      selectedItem: {
        content: "",
      },
      tableLoaded: false,
    };
  },
  created() {
    const resourceLabel = this.$route.params.resourceLabel;

    if (resourceLabel) {
      const { path } = this.$route;
      this.$updateVisitedView({
        path,
        subTitle: `${resourceLabel}`,
      });
    }

    const ifOpenFromListPage = Boolean(this.$route.params.resourceLabel);

    // 只在点击tab的刷新按钮时调用refresh
    if (!ifOpenFromListPage) {
      this.refresh();
    }
  },
  mounted() {
    this.tableConfig.tableHeight = this.$refs.tableContainer.offsetHeight;
    this.tableLoaded = true;
  },
  activated() {
    // params中的字段如果在url的路径中不存在，那么只会在跳转的时候传递过来，如果刷新页面就获取不到了
    // 因此resourceLabel可以用来判断是否由列表页点击跳转过来
    const ifOpenFromListPage = Boolean(this.$route.params.resourceLabel);

    if (ifOpenFromListPage) {
      this.refresh();
    }
  },
  methods: {
    queryList({ id }) {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
      };

      config.filters = [
        this.__newFilter({
          column: "backupResourceId",
          comparison: "EQ",
          params: id,
        }),
      ];

      return configBackupRecordService.queryRecordList(config).then((res) => {
        if (res.status === 200) {
          this.data = res.data.rows.map((item) => {
            if (item.baseline) {
              item.label += `（基线文件）`;
            }

            return item;
          });
          this.tableConfig.total = res.data.total;
        }
      });
    },
    compareConfig() {
      const selection = this.$refs.table.getSelection();

      if (selection.length !== 2) {
        return this.$warn("请选择两份数据对比!");
      }

      const [{ id: sourceId }, { id: targetId }] = selection;

      this.$toPage({
        name: "configCheckCompare",
        params: { sourceId, targetId },
      });
    },
    goback() {
      this.$backPage({
        to: {
          name: "configCheck",
        },
        close: true,
      });
    },
    async deleteRule(ids) {
      const { action } = await this.$commonHiteConfirm({ text: "确认删除吗?" });
      if (action === "cancel") return;

      configBackupRecordService.deleteRecord(ids).then((res) => {
        if (res.status === 200) {
          this.$deleteInfo(res.data);
          this.refresh();
        } else {
          this.$errorTip(`删除失败:${message}`);
        }
      });
    },
    async singleDel(row) {
      this.deleteRule([row.id]);
    },
    async batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.deleteRule(selection.map((item) => item.id));
    },
    exportConfig() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再进行导出",
          type: "warning",
        });
        return;
      }

      selection.forEach((item, index) =>
        this.$downloadTXT({
          filename: item.label,
          text: item.content,
        })
      );
    },
    handleCurrentChange(row) {
      this.selectedItem = row;
    },
    async setAsBaseLine(row) {
      const ifHasBaseline = this.data.some((item) => item.baseline);
      let confirmText = "请确认是否设置为基线?";

      if (ifHasBaseline) {
        confirmText = "成功后将覆盖当前基线，是否继续?";
      }

      const { action } = await this.$commonHiteConfirm({
        text: confirmText,
      });
      if (action === "cancel") return;

      configBackupRecordService.setBaseline(row).then((res) => {
        if (res.status === 200) {
          this.$message({
            message: "设置基线成功",
            type: "success",
          });

          this.refresh();
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    refresh() {
      const { id } = this.$route.params;

      this.queryList({ id }).then(() => {
        let selectedRow = null;
        const selectedItem =
          this.selectedItem &&
          this.data.find((item) => item.id === this.selectedItem.id);

        if (selectedItem) {
          selectedRow = selectedItem;
        } else {
          selectedRow = this.data[0];
        }

        if (selectedRow) {
          this.$refs.table.setCurrentRow(selectedRow);
        }
      });
    },
  },
};
