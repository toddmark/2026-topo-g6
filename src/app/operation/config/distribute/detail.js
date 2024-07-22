import Compare from "./components/compare/index.vue";

export default {
  name: "ConfigSendDetail",
  components: { Compare },
  data() {
    return {};
  },
  methods: {
    goback() {
      this.$backPage({
        to: {
          name: "configDistribute",
        },
        close: true,
      });
    },
  },
};
