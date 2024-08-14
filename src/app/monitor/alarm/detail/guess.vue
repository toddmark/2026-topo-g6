<template>
  <el-alert type="warning" show-icon :closable="false">
    <a @click="showScript">{{ result }}</a>

    <hite-dialog title="编辑算法" :visible.sync="showSC" width="1275px" height="80%" @close="close">
      <editor v-model="sc" @init="editorInit" :lang="'javascript'" theme="chrome" min-width="500" height="700"
        :options="{ enableBasicAutocompletion: true, enableSnippets: true, enableLiveAutocompletion: true, tabSize: 2 }">
      </editor>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">取消</hite-button>
        <hite-button @click="confirm">确定</hite-button>
      </div>
    </hite-dialog>
  </el-alert>
</template>

<script>

import stormService from "@/api/monitor/netStormSetting.js";
import editor from "vue2-ace-editor";

export default {
  components: {
    editor,
  },
  props: {
    alarm: {
      require: true
    }
  },
  data() {
    return {
      result: "",
      showSC: false,
      sc: ""
    };
  },
  computed: {
  },
  created() {
    this.calculate();
  },
  methods: {
    editorInit: function () {
      require("brace/ext/language_tools");
      require("brace/theme/chrome");
      require("brace/mode/javascript");
      require("brace/snippets/javascript");
      require('brace/mode/html');
      require('brace/snippets/html');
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
      this.sc = localStorage.getItem("storm");
      this.showSC = true;
    },
    confirm() {
      localStorage.setItem("storm", this.sc);
      this.showSC = false;
    },
    close() {
      this.showSC = false;
    },
    run(alarm, storm) {
      let result = "";
      try {
        let scriptText = localStorage.getItem("storm");
        result = new Function("alarm", "storm", scriptText)(alarm, storm);
      } catch (err) {
        console.warn("run error", err);
      }
      if (result == null || result == "") {
        result = "溯源失败！"
      }
      this.result = "网络风暴疑似监测点:" + result;
    },
    test(alarm, storm) {
      let result = "";
      let list = storm.stormPlayNodeList;
      if (list == null || list.length < 10) {
        let idx = (alarm.alarmStatus == "RECOVER" && alarm.recoverReson == "AUTO_RECOVER") ? (list.length - 2) : (list.length - 1)
        let point = list[idx];
        result = getRes(point)
      } else {

      }
      return result;
      function getRes(point) {
        debugger;
        return "";

      }
      function eq(first, second) {

      }
    }
  },
};
</script>
