import FruTableDialog from "../FruTableDialog/index.vue";
import { getFruTableDialogCfg } from "./utils/config";

export default {
  name: "DevBtn",
  components: { FruTableDialog },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      fruTableDialogCfg: getFruTableDialogCfg(),
    };
  },
  methods: {
    openFruTableDialog() {
      this.fruTableDialogCfg.visible = true;
      this.fruTableDialogCfg.resourceId = this.settingData.resourceId;
    },
    closeFruTableDialog() {
      this.fruTableDialogCfg = getFruTableDialogCfg();
    },
  },
};
