import ScanTip from "../scanTip/index.vue";
import { getList } from "./utils/config";

export default {
  name: "Description",
  components: {
    ScanTip,
  },
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      list: getList(),
    };
  },
};
