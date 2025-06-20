import TurnPage from "@/app/home/components/turn-page/index.vue";

export default {
  name: "AlarmLevelFilter",
  components: {
    TurnPage,
  },
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    options: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {};
  },
  methods: {
    toggleCheck({ opt }) {
      const { value: level } = opt;
      const value = this.value.slice();

      if (value.includes(level)) {
        //取消选中
        value.splice(value.indexOf(level), 1);
      } else {
        // 选中
        value.push(level);
      }

      this.$emit("change", value);
    },
  },
};
