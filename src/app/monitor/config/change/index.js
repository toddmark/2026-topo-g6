import configUpdateLogService from "@/api/operation/configUpdateLogService";
import MonacoDiffShot from "@/app/components/monaco/monacoDiffShot/index.vue";
import RequestQueue from "@/utils/requestQueue";
import { queryCompareDetail, requestLogList } from "./utils/request";
import {
  getManagementTableConfig,
  getExportData,
  getExportingCfg,
} from "./utils/config";

export default {
  name: "ConfigChanging",
  components: { MonacoDiffShot },
  computed: {
    hasResourceViewPermission() {
      return this.$store.state.user.userInfo.permissions.includes('resource:resource:view');
    }
  },
  data() {
    return {
      exportingCfg: getExportingCfg(),
      tableConfig: getManagementTableConfig({ vm: this }),
      page: [],
      // 导出 start
      exportData: getExportData(),
      requestQueueIns: new RequestQueue({ concurrency: 6 }), // 使用队列，最多同时6个请求
      // 导出 end
      query: {},
    };
  },
  methods: {
    async queryList(config) {
      let tempConfig = JSON.parse(JSON.stringify(config));
      if (this.$route.query && this.$route.query.filters) {
        tempConfig.filters = this.__andFilters(
          JSON.parse(this.$route.query.filters),
          tempConfig.filters,
          "AND"
        );
      }
      const { logList, total } = await requestLogList({
        config: tempConfig,
        vm: this,
      });
      this.page = logList;
      this.tableConfig.total = total;
    },
    async handleResourceClick(data) {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      const { resourceId } = data.row;

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: resourceId,
      });

      if (resourceStatus === "exist") {
        this.$toPage({
          name: "resourceView",
          params: {
            meta: res.data.metaClass,
            id: data.row.resourceId,
          },
        });
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    exportList() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量导出",
          type: "warning",
        });
        return;
      }

      this.exportData.exporting = true;
      this.exportingCfg = getExportingCfg();
      this.exportingCfg.loading = true;

      // 请求计数，用于判断是否是最后一次请求
      let finishCount = 0;
      this.exportData.selection = selection;

      selection.forEach((item) => {
        const requestPromiseFactory = () => {
          return queryCompareDetail(item)
            .then(([sourceData, targetData]) => {
              finishCount++;

              const sourceTitle = sourceData.label;
              const sourceContent = sourceData.content;
              const targetTitle = targetData.label;
              const targetContent = targetData.content;
              const { resourceLabel, ip } = item;

              // 将对比结果存储到队列
              this.exportData.exportQueue.push({
                resourceLabel,
                ip,
                sourceTitle,
                sourceContent,
                targetTitle,
                targetContent,
                finishCount,
              });

              // 每次push后，判断当前是否在渲染，否则将列首数据取出渲染
              this.renderDiffShot();
            })
            .catch((err) => {
              console.error(err);
              finishCount++;
            });
        };

        this.requestQueueIns.enqueue(requestPromiseFactory);
      });
    },
    renderDiffShot() {
      console.log(
        "exportQueue",
        this.exportData.ifShowDiffShot,
        this.exportData.exportQueue.length
      );
      // 判断当前是否在渲染，否则将列首数据取出渲染
      if (
        !this.exportData.ifShowDiffShot &&
        this.exportData.exportQueue.length > 0
      ) {
        const data = this.exportData.exportQueue.shift();
        const {
          sourceTitle,
          sourceContent,
          targetTitle,
          targetContent,
          resourceLabel,
          ip,
          finishCount,
        } = data;

        this.exportData.ifShowDiffShot = true;
        this.exportData.sourceTitle = sourceTitle;
        this.exportData.sourceContent = sourceContent;
        this.exportData.targetTitle = targetTitle;
        this.exportData.targetContent = targetContent;
        this.exportData.fileName = resourceLabel || ip;
        this.exportData.exportedCount = finishCount;
      }
    },
    diffShotExpored() {
      console.log("exportQueue diffShotExpored");
      this.exportingCfg.progress.percentage = +this.__toFixed({
        value:
          (this.exportData.exportedCount / this.exportData.selection.length) *
          100,
        fixed: 0,
      });

      // 导出最后一条，清空数据
      if (this.exportingCfg.progress.percentage === 100) {
        this.exportingCfg.text = "导出完成";
        this.exportingCfg.textDot = "false";
        this.$success("导出完成，请在浏览器下载内容中查看");
        setTimeout(() => {
          this.exportData = getExportData();
          this.exportingCfg.loading = false;
        }, 1000);
      } else {
        // 继续导出
        this.exportData.ifShowDiffShot = false;
        // this.$nextTick(() => {
        //   this.renderDiffShot();
        // });

        setTimeout(() => {
          this.renderDiffShot();
        }, 0);
      }
    },
    async del(ids) {
      const { action } = await this.$commonHiteConfirm({
        text: "确认删除吗?",
      });

      if (action !== "confirm") return;

      configUpdateLogService.deleteLog(ids).then((res) => {
        if (res.status === 200) {
          this.$deleteInfo(res.data);
          this.$refs.table.reloadData();
        } else {
          this.$errorTip("删除失败:" + res.message);
        }
      });
    },
    singleDel(row) {
      this.del([row.id]);
    },
    batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条数据，再批量删除",
          type: "warning",
        });
        return;
      }

      this.del(selection.map((item) => item.id));
    },
    refreshData() {
      setTimeout(() => this.refreshData(), 1000);
    },
    toDetail(row) {
      const { recordId: targetId, compareRecordId: sourceId } = row;

      this.$toPage({
        name: "configChangeDetail",
        params: { sourceId, targetId },
      });
    },
  },
};
