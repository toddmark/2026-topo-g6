import videoDevSettingService from "@/api/operation/videoDevSettingService";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import { getTableConfig } from "./utils/constant";

export default {
  name: "videoRules",
  components: {
    samplingSelect
  },
  data() {
    return {
      tableConfig: getTableConfig({ vueComp: this }),
      page: [],
      sampling: {
        visible: false,
        id: 0,
        samplingAppId: null
      },
      samplingRules: {}
    };
  },
  methods: {
    queryRules(config) {
      videoDevSettingService.querySettingList(config).then(res => {
        if(res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          this.$errorTip(res.message)
        }
      })
    },
    addRule() {
      this.$toPage(
        {
          name: "videoRuleAdd",
        },
        true
      );
    },
    editRule(row) {
      this.$toPage(
        {
          name: "videoRuleEdit",
          params: {
            id: row.id,
          },
        },
        true
      );
    },
    popExecute(row) {
      this.sampling.id = row.id;
      this.sampling.visible = true;
    },
    async executeRule() {
      const { status, message } = await videoDevSettingService.executeSetting(this.sampling.id, this.sampling.samplingAppId);
      if (status === 200) {
        this.$success("操作成功");
        this.closeSampling();
        // this.$refs.table.reloadData();
      } else {
        this.$errorTip(`操作失败:${message}`);
      }
    },
    closeSampling() {
      this.sampling.visible = false;
      this.sampling.id = 0;
      this.sampling.samplingAppId = null;
    },
    async deleteRule(ids) {
      const { action } = await this.$commonHiteConfirm({ text: "确认删除吗?" });
      if (action === "cancel") return;

      const { status, data, message } = await videoDevSettingService.deleteSetting(ids);

      if (status === 200) {
        this.$deleteInfo(data);
        // this.$refs.table.reloadData();
      } else {
        this.$errorTip(`删除失败:${message}`);
      }
    },
    async delRule(row) {
      this.deleteRule(row.id);
    },
    async batchDel() {
      const selection = this.$refs.table.getSelection();

      if (selection.length === 0) {
        this.$message({
          message: "请至少选择一条记录，再批量删除",
          type: "warning",
        });
        return;
      }

      this.deleteRule(selection.map((item) => item.id));
    },
    changeStatusColor(status) {
      if (status === 0) {
        return "failed";
      } else if (status === 1) {
        return "succeed";
      } else {
        return "executing";
      }
    },
    refreshData() {
      this.tableConfig.pageNum = 1;
      this.$refs.table?.reloadData();
    },
  },
};
