<template>
  <div class="guess-alert">
    <div class="row-title">
      <div class="prefix-icon">
        <img
          src="/static/images/topo/lighting.svg"
          width="100%"
          height="100%"
        />
      </div>
      <div class="text">{{ title }}</div>
    </div>
    <div v-if="high" class="row row-high">
      <div class="prefix-flag"></div>
      <div class="text">高预估：{{ high }}</div>
    </div>
    <div v-if="mid" class="row row-mid">
      <div class="prefix-flag"></div>
      <div class="text">中预估：{{ mid }}</div>
    </div>
    <div v-if="low" class="row row-low">
      <div class="prefix-flag"></div>
      <div class="text">低预估：{{ low }}</div>
    </div>
  </div>
</template>

<script>
import stormService from "@/api/monitor/netStormSetting.js";
import { getObject, getArray, getString } from "@/utils/index";
import editor from "vue2-ace-editor";

export default {
  components: {
    editor,
  },
  props: {
    id: {
      type: [Number, String],
    },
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
      const id = this.id;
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
        // 默认使用全局脚本
        let scriptText = localStorage.getItem("storm");

        // 如果有规则脚本，使用规则脚本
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
  },
};
</script>
<style lang="scss" scoped>
.guess-alert {
  background: rgba(20, 137, 244, 0.1);
  border-radius: 4px;
  padding: 5px 9px;
  font-size: 14px;
  color: var(--basic-font-color);
  .row {
    display: flex;
    align-items: flex-start;
    margin-top: 4px;
    &:first-child {
      margin-top: 0;
    }
    .prefix-flag {
      width: 12px;
      height: 12px;
      border-radius: 6px;
      margin-left: 2px;
      margin-top: 5px;
    }
    .text {
      margin-left: 6px;
      flex: 1;
      word-break: break-all;
      line-height: 22px;
    }
  }
  .row-high {
    .prefix-flag {
      background: #f84040;
    }
  }
  .row-mid {
    .prefix-flag {
      background: #ffa439;
    }
  }
  .row-low {
    .prefix-flag {
      background: #5cbbff;
    }
  }
  .row-title {
    display: flex;
    align-items: center;
    .prefix-icon {
      width: 16px;
      height: 16px;
      font-size: 0;
    }
    .text {
      margin-left: 4px;
      line-height: 22px;
    }
  }
}
</style>
