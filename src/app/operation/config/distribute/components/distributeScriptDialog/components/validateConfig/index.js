import MonacoEditor from "@/app/components/monaco/monacoEditor/index.vue";
import { getValidateConfigTableConfig } from "../../utils/config";

export default {
  name: "ValidateConfig",
  components: { MonacoEditor },
  props: {
    data: {
      type: Object,
      default: () => ({
        resourceList: [],
        script: "",
      }),
    },
  },
  data() {
    return {
      tableConfig: getValidateConfigTableConfig({ vm: this }),
    };
  },
  methods: {
    getStatusColor(status) {
      if (status) {
        return "green-column";
      } else {
        return "red-column";
      }
    },
    prev() {
      this.$emit("prev");
    },
    async next() {
      // const disallowedPattern = /(^|\s)(save|write|copy|run|start)(\s|$)/gm;
      // const hasDisallowedWord = disallowedPattern.test(this.data.script);

      // if (hasDisallowedWord) {
      //   return this.$message.warning(
      //     "脚本中不应包含save、write、copy run start等指令"
      //   );
      // }

      const { action } = await this.$commonHiteConfirm({
        text: "即将对所选设备执行配置下发，若配置指令不正确，可能会影响设备或者当前业务的正常运行，请确认是否继续执行？",
      });
      if (action === "cancel") return;

      this.data.resourceList = this.data.resourceList.map((item) => {
        item.config = this.data.script;
        return item;
      });

      this.$emit("next");
    },
  },
};
