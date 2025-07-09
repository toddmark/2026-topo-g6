import AlarmDetailForm from "@/app/monitor/alarm/form.vue";

export default {
  name: "AlarmDetailDialog",
  components: { AlarmDetailForm },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "告警详情",
    },
    id: {
      type: [Number, String],
    },
  },
  data() {
    return {
      loading: false,
      hideMap: {
        fishboneData: true, // 隐藏鱼骨图
        confirmDataList: true, // 隐藏留言信息
        messageBtn: true, // 隐藏留言按钮
      },
    };
  },
  created() {},
  methods: {
    close() {
      this.$emit("close");
    },
    startLoading() {
      this.loading = true;
    },
    stopLoading() {
      this.loading = false;
    },
  },
};
