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
      <div class="text" @click="showScript">高预估：{{ high }}</div>
    </div>
    <div v-if="mid" class="row row-mid">
      <div class="prefix-flag"></div>
      <div class="text" @click="showScript">中预估：{{ mid }}</div>
    </div>
    <div v-if="low" class="row row-low">
      <div class="prefix-flag"></div>
      <div class="text" @click="showScript">低预估：{{ low }}</div>
    </div>
    <hite-dialog
      title="编辑算法"
      :visible.sync="showSC"
      width="1275px"
      height="80%"
      @close="close"
    >
      <editor
        v-model="sc"
        @init="editorInit"
        :lang="'javascript'"
        theme="chrome"
        min-width="500"
        height="700"
        :options="{
          enableBasicAutocompletion: true,
          enableSnippets: true,
          enableLiveAutocompletion: true,
          tabSize: 2,
        }"
      >
      </editor>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">取消</hite-button>
        <hite-button @click="confirm">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import stormService from "@/api/monitor/netStormSetting.js";
import settingService from "@/api/monitor/settingService.js";
import editor from "vue2-ace-editor";

export default {
  components: {
    editor,
  },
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
      showSC: false,
      sc: "",
    };
  },
  computed: {},
  created() {
    this.calculate();
  },
  methods: {
    editorInit: function () {
      require("brace/ext/language_tools");
      require("brace/theme/chrome");
      require("brace/mode/javascript");
      require("brace/snippets/javascript");
      require("brace/mode/html");
      require("brace/snippets/html");
    },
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
    showScript() {
      if (
        sessionStorage.getItem("devMode") != null &&
        sessionStorage.getItem("devMode") == "devManager"
      ) {
        this.sc = localStorage.getItem("storm");
        this.showSC = true;
      }
    },
    confirm() {
      localStorage.setItem("storm", this.sc);
      settingService.set("storm", this.sc);
      this.showSC = false;
    },
    close() {
      this.showSC = false;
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
