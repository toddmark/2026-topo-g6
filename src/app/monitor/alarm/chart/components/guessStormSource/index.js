import stormService from "@/api/monitor/netStormSetting.js";

export default {
  name: "GuessStormSource",
  props: {
    alarm: {
      require: true,
    },
  },
  data() {
    return {
      result: "",
      ifShow: false,
    };
  },
  created() {
    this.calculate();
  },
  methods: {
    calculate() {
      const id = this.$route.params.id;
      stormService.playStormAlarmById(id).then((res) => {
        if (res.status === 200) {
          this.run(this.alarm, res.data);
          this.sliderValue = 0;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    run(alarm, storm) {
      let result = null;
      try {
        let scriptText = localStorage.getItem("storm");
        result = new Function("alarm", "storm", scriptText)(alarm, storm);
      } catch (err) {
        console.warn("run error", err);
      }
      if (result == null) {
        this.result = "分析失败！";
      } else if (result.status != 200) {
        this.result = "分析失败！" + (result.message || "");
      } else {
        this.result = "疑似来源:" + result.data.join(", ");
      }
    },
    handleImageClick() {
      this.ifShow = !this.ifShow;
    },
    handleClose() {
      this.ifShow = false;
    },
  },
};
