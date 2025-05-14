import ConcernedIndicators from "@/app/home/dashboard/widget/concerned_indicators/chart.vue";
import { getDefaultSettingData } from "./utils/config";

export default {
  name: "FruTableDialog",
  components: {
    ConcernedIndicators,
  },

  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    resourceId: {
      type: [String, Number],
      default: "",
    },
  },

  data() {
    return {
      params: {
        resourceId: null,
      },
      tableVisible: false,
      settingData: getDefaultSettingData(),
    };
  },

  created() {
    this.settingData.resourceId = this.resourceId;
    this.params.resourceId = this.resourceId;
  },

  methods: {
    close() {
      this.$emit("close");
    },
  },
};
