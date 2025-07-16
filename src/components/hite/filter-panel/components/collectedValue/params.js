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
    data: {
      type: Object,
      default() {
        return {};
      },
    },
    columns: {
      type: Array,
      default() {
        return [];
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
    getReadonlyValue() {
      const indicatorItem = getObject(this.indicatorItem);
      const { unit, indicatorName, name: itemName } = indicatorItem;
      const params = {
        unit,
        indicatorName,
        itemName,
        value: this.current,
      };

      let val = this.__formatUnit(params);

      // 去除val中的单位
      if (typeof val === "string") {
        val = val.replace(unit, "");
      }

      return val;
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
    indicatorItem() {
      const indicatorItem = this.columns.find(
        (item) => item.name === this.data.column
      );

      return indicatorItem;
    },
  },
};
