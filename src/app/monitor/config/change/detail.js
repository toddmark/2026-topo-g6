import configBackupRecordService from "@/api/operation/configBackupRecordService";
import MonacoDiff from "@/app/components/monaco/monacoDiff/index.vue";
import MonacoDiffHeader from "@/app/components/monaco/monacoDiffHeader/index.vue";
import monacoDiffShot from "@/app/components/monaco/monacoDiffShot/index.vue";
import { getObject } from "@/utils/index";

export default {
  name: "ConfigChangeDetail",
  components: { MonacoDiff, MonacoDiffHeader, monacoDiffShot },
  data() {
    return {
      sourceContent: "",
      targetContent: "",
      sourceTitle: "",
      targetTitle: "",
      fileName: "配置变更信息详情",
      exporting: false,
      ifShowDiffShot: false,
      loading: false,
      loaded: false,
      folded: false,
    };
  },
  computed: {},
  created() {
    const { sourceId, targetId } = this.$route.params;
    const promiseList = [];

    promiseList.push(
      this.queryDetail(sourceId).then((sourceData) => {
        this.sourceTitle = sourceData.label;
        this.sourceContent = sourceData.content;
      })
    );
    promiseList.push(
      this.queryDetail(targetId).then((targetData) => {
        this.targetTitle = targetData.label;
        this.targetContent = targetData.content;
      })
    );

    this.loading = true;
    Promise.all(promiseList).finally(() => {
      this.loading = false;
      this.loaded = true;
    });
  },
  methods: {
    queryDetail(id) {
      return configBackupRecordService.queryRecord({ id }).then((res) => {
        let data = {};

        if (res.status === 200) {
          data = getObject(res.data);
        }

        return data;
      });
    },
    goback() {
      this.$backPage({
        to: {
          name: "configChange",
        },
        close: true,
      });
    },
    async exportResult() {
      if (this.exporting) return;

      this.exporting = true;

      this.ifShowDiffShot = true;
    },
    diffShotExpored() {
      this.exporting = false;
      this.ifShowDiffShot = false;
    },
    fold() {
      this.folded = true;
      this.$refs.monacoDiff.showDiff();
    },
    unfold() {
      this.folded = false;
      this.$refs.monacoDiff.showAll();
    },
  },
};
