import { getArray } from "@/utils/index";

export default {
  name: "Card",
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
    fruAttributeList() {
      const fruAttributeList = getArray(this.data.fruAttributeList).slice(
        0,
        this.maxLength
      );
      return fruAttributeList;
    },
  },
};
