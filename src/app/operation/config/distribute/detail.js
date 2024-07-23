import MonacoDiffShot from "@/app/components/monaco/monacoDiffShot/index.vue";
import Compare from "./components/compare/index.vue";

export default {
  name: "ConfigDistributeDetail",
  components: { Compare, MonacoDiffShot },
  provide() {
    // use function syntax so that we can access `this`
    return {
      exportMonacoDiffShot: this.exportMonacoDiffShot,
    };
  },
  data() {
    return {
      ifShowDiffShot: false,
      shotData: {
        leftInfo: {
          label: "",
          content: "",
        },
        rightInfo: {
          label: "",
          content: "",
        },
        fileName: "",
      },
    };
  },
  methods: {
    goback() {
      this.$backPage({
        to: {
          name: "configDistribute",
        },
        close: true,
      });
    },
    exportMonacoDiffShot(shotData) {
      this.ifShowDiffShot = true;
      this.shotData = shotData;
    },
    diffShotExpored() {
      this.ifShowDiffShot = false;
      if (typeof this.shotData.diffShotExpored === "function") {
        this.shotData.diffShotExpored();
      }
    },
  },
};
