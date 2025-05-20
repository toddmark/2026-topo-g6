import collectedValue from "../collectedValue/index.vue";
import indicatorValue from "../indicatorValue/index.vue";
import resourceValue from "../resourceValue/index.vue";
import {
  SAMPLING_VALUE,
  INDICATOR_ITEM_VALUE,
  CMDB_VALUE,
} from "../utils/config";

export default {
  name: "ParamsBox",
  components: {
    collectedValue,
    indicatorValue,
    resourceValue,
  },
  props: {
    currentValue: {
      type: Object,
      default() {
        return {};
      },
    },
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
    useParamsSelect: {
      type: Boolean,
      default: false,
    },
    resourceClass: {
      type: String,
      default: "",
    },
    columnType: {
      type: String,
      default: "",
    },
    meta: {
      type: String,
      default: "",
    },
    columns: {
      type: Array,
      default() {
        return [];
      },
    },
  },
  data() {
    return {
      SAMPLING_VALUE,
      INDICATOR_ITEM_VALUE,
      CMDB_VALUE,
    };
  },
  methods: {
    handleTypeChange() {
      this.data.params = null;
      // 部件属性没有值，使用null，ps：compAttribute在resource-value组件中使用
      this.data.compAttribute = null;
    },
  },
};
