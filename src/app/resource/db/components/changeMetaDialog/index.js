import SingleMetaDialog from "../singleMetaDialog/index.vue";
import MultiMetaDialog from "../multiMetaDialog/index.vue";

export default {
  name: "ChangeMetaDialog",
  components: { SingleMetaDialog, MultiMetaDialog },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {};
  },
  computed: {
    single() {
      return this.list.length === 1;
    },
    multiple() {
      return this.list.length > 1;
    },
  },
};
