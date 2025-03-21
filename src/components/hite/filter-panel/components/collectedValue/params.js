import resourceMeta from "@/app/components/meta/resource/index.vue";
import { getObject } from "@/utils/index";

export default {
  name: "HiteFilterParam",
  inheritAttrs: false,
  components: {
    resourceMeta,
  },
  model: {
    prop: ["value"],
    event: ["input"],
  },
  props: {
    value: {},
    comparison: {
      required: true,
    },
    column: {
      type: Object,
    },
    readonly: {
      type: Boolean,
      default() {
        return false;
      },
    },
  },
  data() {
    return {};
  },
  created() {},
  mounted() {},
  methods: {
    refresh() {
      console.log("param refresh:" + this.column);
    },
  },
  watch: {
    column: {
      handler(val) {
        this.refresh();
      },
      immediate: true,
    },
    comparison: {
      handler(val) {
        this.refresh();
      },
      immediate: true,
    },
  },
  computed: {
    current: {
      get() {
        return this.value;
      },
      set(value) {
        this.$emit("input", value);
      },
    },
    calcColumn: {
      get() {
        const column = getObject(this.column);
        return column;
      },
      set(value) {},
    },
  },
};
