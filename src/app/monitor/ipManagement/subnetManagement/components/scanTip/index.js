import moment from "moment";

export default {
  name: "ScanTip",
  props: {
    node: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {};
  },
  computed: {
    subnet() {
      return this.node.subnet;
    },
  },
  methods: {
    timestampToDate(str) {
      return moment(str).format("YYYY-MM-DD HH:mm:ss");
    },
  },
};
