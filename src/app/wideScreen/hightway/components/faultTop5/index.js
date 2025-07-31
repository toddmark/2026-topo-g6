import { getNumber } from "@/utils/index";

export default {
  name: "FaultTop5",
  props: {
    title: {
      type: String,
      default: "",
    },
    data: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      list: [],
    };
  },
  watch: {
    data: {
      handler(val) {
        if (val.length === 0) {
          this.list = [];
          return;
        }

        // 按照故障数从大到小排序，...val 避免修改原数据
        val = [...val].sort((a, b) => b.value - a.value);

        const firstItem = val[0];

        if (firstItem.value > 0) {
          this.list = val.map((item) => {
            const value = getNumber(item.value);
            return {
              ...item,
              progressValue: Math.round((value / firstItem.value) * 100),
            };
          });
        } else {
          this.list = val;
        }
      },
      immediate: true,
    },
  },
};
