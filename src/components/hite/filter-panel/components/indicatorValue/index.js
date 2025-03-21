import indicatorItem from "@/app/components/indicator/cascader/index.vue";

export default {
  name: "IndicatorValue",
  components: { indicatorItem },
  props: {
    data: {
      type: Object,
      default() {
        return {};
      },
    },
    readonly: {
      type: Boolean,
      default() {
        return false;
      },
    },
    columns: {
      type: Array,
      default() {
        return [];
      },
    },
    columnType: {
      type: String,
      default: "",
    },
    meta: {
      type: String,
      default: "",
    },
  },
  data() {
    return {};
  },
  computed: {
    selectedIndicator() {
      return this.columns.find((col) => {
        const name = col.name;
        const isSelectedIndicator = this.data.column === name;
        return isSelectedIndicator;
      });
    },
    filteredColumns() {
      return this.columns.filter((col) => {
        const { selectedIndicator } = this;
        const isNotSelectedIndicator = selectedIndicator.name !== col.name;
        const isDataTypeEqual = selectedIndicator.dataType === col.dataType;
        const isUnitEqual = selectedIndicator.unit === col.unit;

        return isNotSelectedIndicator && isDataTypeEqual && isUnitEqual;
      });
    },
  },
};
