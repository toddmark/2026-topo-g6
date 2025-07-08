import { getArray } from "@/utils/index";
import CardTooltip from "../CardTooltip/index.vue";

export default {
  name: "Card",
  components: { CardTooltip },
  props: {
    data: {
      type: Object,
      default: () => ({}),
    },
    maxLength: {
      type: Number,
      default: 3,
    },
  },
  computed: {
    slicedFruAttributeList() {
      const slicedFruAttributeList = getArray(this.data.fruAttributeList).slice(
        0,
        this.maxLength
      );
      return slicedFruAttributeList;
    },
    fruTypeNameItem() {
      return {
        key: "标识",
        value: this.data.fruTypeName,
      };
    },
    displayAttrList() {
      return [this.fruTypeNameItem, ...this.slicedFruAttributeList];
    },
    tooltipAttributeList() {
      return [this.fruTypeNameItem, ...getArray(this.data.fruAttributeList)];
    },
  },
};
