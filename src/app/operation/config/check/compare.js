import configBackupRecordService from "@/api/operation/configBackupRecordService";
import MonacoDiff from "@/app/components/monaco/monacoDiff/index.vue";
import MonacoDiffHeader from "@/app/components/monaco/monacoDiffHeader/index.vue";
import { getObject } from "@/utils/index";
import { exportResult } from "./utils/export";

export default {
  name: "about",
  components: { MonacoDiff, MonacoDiffHeader },
  data() {
    return {
      sourceContent: "",
      targetContent: "",
      sourceTitle: "",
      targetTitle: "",
      exporting: false,
    };
  },
  computed: {},
  created() {
    const { sourceId, targetId } = this.$route.params;

    this.queryDetail(sourceId).then((sourceData) => {
      this.sourceTitle = sourceData.label;
      this.sourceContent = sourceData.content;
    });

    this.queryDetail(targetId).then((targetData) => {
      this.targetTitle = targetData.label;
      this.targetContent = targetData.content;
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
    async exportResult() {
      if (this.exporting) return;

      this.exporting = true;

      try {
        await exportResult({ vm: this });
      } catch (err) {
        console.error(err);
      } finally {
        this.exporting = false;
      }
    },
  },
};
