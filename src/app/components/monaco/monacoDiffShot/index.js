import MonacoDiff from "@/app/components/monaco/monacoDiff/index.vue";
import MonacoDiffHeader from "@/app/components/monaco/monacoDiffHeader/index.vue";
import { exportResult } from "./utils/export";

export default {
  name: "monacoDiffShot",
  components: { MonacoDiff, MonacoDiffHeader },
  props: {
    sourceContent: {
      type: String,
      default: "",
    },
    targetContent: {
      type: String,
      default: "",
    },
    sourceTitle: {
      type: String,
      default: "",
    },
    targetTitle: {
      type: String,
      default: "",
    },
    fileName: {
      type: String,
      default: "",
    },
    autoExport: {
      type: Boolean,
      default: true,
    },
    onlyShowDiff: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {};
  },
  computed: {
    ifSourceAndTargetEqual() {
      return this.sourceContent === this.targetContent;
    },
  },
  methods: {
    async export() {
      await exportResult({ vm: this, fileName: this.fileName });
    },
    exportAndEmit() {
      if (this.autoExport) {
        if (this.onlyShowDiff) {
          this.fold();
        }
        setTimeout(() => {
          this.export().then(() => this.$emit("expored"));
        }, 0);
      }
    },
    onDidUpdateDiff() {
      setTimeout(() => {
        this.exportAndEmit();
      }, 1500);
    },
    fold() {
      this.$refs.monacoDiff.showDiff();
    },
    unfold() {
      this.$refs.monacoDiff.showAll();
    },
  },
};
