import stormService from "@/api/monitor/netStormSetting.js";
import { timeoutPromise, getObject, getArray, getString } from "@/utils/index";

export default {
  name: "GuessStormSource",
  props: {
    alarm: {
      require: true,
    },
  },
  data() {
    return {
      title: "分析中......",
      high: "",
      mid: "",
      low: "",
      ifShow: false,
      duration: 500,
      ruleData: null,
    };
  },
  computed: {
    ruleScript() {
      const ruleData = getObject(this.ruleData);
      return getString(ruleData.ruleScript);
    },
  },
  created() {
    this.calculate();
  },
  methods: {
    async calculate() {
      const id = this.$route.params.id;
      const promiseList = [];

      promiseList.push(this.$getAlarmRule({ id: this.alarm.detectorId }));
      promiseList.push(stormService.playStormAlarmById(id));

      const [ruleData, stormData] = await Promise.all(promiseList);

      this.ruleData = ruleData.data;

      if (stormData.status === 200) {
        const storm = getObject(stormData.data);
        const deviceList = getArray(storm.deviceList);
        const linkInstanceList = getArray(storm.linkInstanceList);
        const stormPlayNodeList = getArray(storm.stormPlayNodeList);

        this.run({
          alarm: this.alarm,
          storm,
          deviceList,
          linkInstanceList,
          stormPlayNodeList,
        });
        this.sliderValue = 0;
      } else {
        this.$errorTip(stormData.message);
      }
    },
    run(args = {}) {
      const { alarm, storm, deviceList = [], linkInstanceList = [], stormPlayNodeList = [] } = args;
      let result = null;
      try {
        let scriptText = localStorage.getItem("storm");

        if (this.ruleScript) {
          scriptText = this.ruleScript;
        }

        result = new Function("alarm", "storm", "deviceList", "linkInstanceList", "stormPlayNodeList", scriptText)(alarm, storm, deviceList, linkInstanceList, stormPlayNodeList);
      } catch (err) {
        console.warn("run error", err);
      }
      if (result == null) {
        this.title = "分析失败！";
      } else if (result.status != 200) {
        this.title = "分析失败！" + (result.message || "");
      } else {
        this.title = "经分析网络风暴疑似来源：";
        this.high = result.data.high.join(", ");
        this.mid = result.data.mid.join(", ");
        this.low = result.data.low.join(", ");
      }
    },
    show() {
      this.ifShow = true;
    },
    async close() {
      this.ifShow = false;

      // 等待动画完成
      await timeoutPromise({ timeout: this.duration });
      const domContent = this.$refs.content;
      domContent.scrollTop = 0;
    },
    handleImageClick() {
      if (this.ifShow) {
        this.close();
      } else {
        this.show();
      }
    },
    handleClose() {
      this.close();
    },
  },
};
