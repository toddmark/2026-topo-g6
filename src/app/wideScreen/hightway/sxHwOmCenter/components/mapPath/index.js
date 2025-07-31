export default {
  name: "MapPath",
  data() {
    return {
      showFaultInfo: false,
    };
  },
  methods: {
    handlerMouseEnter() {
      this.showFaultInfo = true;
    },
    handlerMouseLeave() {
      this.showFaultInfo = false;
    },
  },
};
