import configBackupRecordService from "@/api/operation/configBackupRecordService";
import MonacoDiff from "@/app/components/monaco/monacoDiff/index.vue";
import MonacoDiffHeader from "@/app/components/monaco/monacoDiffHeader/index.vue";
import monacoDiffShot from "@/app/components/monaco/monacoDiffShot/index.vue";
import { getObject } from "@/utils/index";

export default {
  name: "Compare",
  components: { MonacoDiff, MonacoDiffHeader, monacoDiffShot },
  data() {
    return {
      sourceContent: "",
      targetContent: "",
      sourceTitle: "",
      targetTitle: "",
      fileName: "配置对比详情",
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

    promiseList.push(this.queryDetail(sourceId));
    promiseList.push(this.queryDetail(targetId));

    this.loading = true;
    Promise.all(promiseList)
      .then(([data1, data2]) => {
        const sortedData = [data1, data2].sort(
          (a, b) => a.backupTime - b.backupTime
        );
        const [sourceData, targetData] = sortedData;
        this.sourceTitle = sourceData.label;
        this.sourceContent = sourceData.content;
        this.targetTitle = targetData.label;
        this.targetContent = targetData.content;
      })
      .finally(() => {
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
          name: "configCheckBackup",
        },
        close: true,
        backup: {
          to: {
            name: "configCheck",
          },
          close: true,
        },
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
