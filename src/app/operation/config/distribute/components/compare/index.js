import configBackupRecordService from "@/api/operation/configBackupRecordService";
import MonacoDiff from "@/app/components/monaco/monacoDiff/index.vue";
import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import MonacoHeader from "@/app/components/monaco/monacoHeader/index.vue";
import MonacoDiffHeader from "@/app/components/monaco/monacoDiffHeader/index.vue";
import { getObject } from "@/utils/index";
import { requestDetail } from "../../utils/request";
import { getFileOptions } from "../../utils/config";
import { setContent } from "../../utils/index";

export default {
  name: "Compare",
  components: {
    MonacoDiff,
    MonacoDiffHeader,
    MonacoEditor,
    MonacoHeader,
  },
  inject: ["exportMonacoDiffShot"],
  props: {
    id: {
      type: [Number, String],
      default: "",
    },
    beforeStartup: {
      type: String,
      default: "",
    },
    beforeRunning: {
      type: String,
      default: "",
    },
    afterRunning: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      fileOptions: [],
      chooseForm: {
        left: "beforeRunning",
        right: "afterRunning",
      },
      exporting: false,
      loading: false,
      loaded: false,
    };
  },
  computed: {
    leftFileOptions() {
      return this.fileOptions.filter(
        (opt) => opt.value !== this.chooseForm.right
      );
    },
    rightFileOptions() {
      return this.fileOptions.filter(
        (opt) => opt.value !== this.chooseForm.left
      );
    },
    leftInfo() {
      let option = this.fileOptions.find(
        (opt) => opt.value === this.chooseForm.left
      );
      option = getObject(option);
      return option;
    },
    rightInfo() {
      let option = this.fileOptions.find(
        (opt) => opt.value === this.chooseForm.right
      );
      option = getObject(option);
      return option;
    },
    thirdInfo() {
      let option = this.fileOptions.find(
        (opt) =>
          ![this.chooseForm.right, this.chooseForm.left].includes(opt.value)
      );
      option = getObject(option);
      return option;
    },
  },
  async created() {
    const { id } = this;
    this.fileOptions = getFileOptions();
    if (id != null && id != "") {
      this.loading = true;
      const { data } = await requestDetail(id);
      this.loading = false;

      if (data) {
        ["beforeStartup", "beforeRunning", "afterRunning"].forEach((type) => {
          const content = data[type] || "";

          setContent({
            options: this.fileOptions,
            type,
            content,
          });
        });
      }
    } else {
      ["beforeStartup", "beforeRunning", "afterRunning"].forEach((type) => {
        const content = this[type] || "";

        setContent({
          options: this.fileOptions,
          type,
          content,
        });
      });
    }

    this.loaded = true;
  },
  methods: {
    async exportResult() {
      if (this.exporting) return;

      this.exporting = true;

      if (typeof this.exportMonacoDiffShot === "function") {
        this.exportMonacoDiffShot({
          leftInfo: this.leftInfo,
          rightInfo: this.rightInfo,
          fileName: "配置对比详情",
          diffShotExpored: this.diffShotExpored,
        });
      }
    },
    diffShotExpored() {
      this.exporting = false;
    },
    exchangeBothSide() {
      const { left, right } = this.chooseForm;
      this.chooseForm.left = right;
      this.chooseForm.right = left;
    },
  },
};
