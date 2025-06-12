import AlarmDetailForm from "./form.vue";

export default {
  name: "AlarmDetail",
  components: {
    AlarmDetailForm,
  },
  data() {
    return {};
  },
  methods: {
    goback() {
      this.$backPage({ to: { name: "alarm" }, close: true });
    },
  },
};
