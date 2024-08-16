<template>
  <el-alert type="info" show-icon :closable="false" :title="title">
    <span v-if="high"><a @click="showScript">高预估: {{ high }}</a><br /></span>
    <span v-if="mid"><a @click="showScript">中预估: {{ mid }}</a><br /></span>
    <span v-if="low"><a @click="showScript">低预估: {{ low }}</a></span>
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
import settingService from "@/api/monitor/settingService.js";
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
      title: "分析中......",
      high: "",
      mid:"",
      low:"",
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
      if(sessionStorage.getItem('devMode') != null && sessionStorage.getItem('devMode') == 'devManager'){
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
        this.title = "分析失败！" + (result.message || '');
      } else {
        this.title = "经分析网络风暴疑似来源:"
        this.high = result.data.high.join(", ");
        this.mid = result.data.mid.join(", ");
        this.low = result.data.low.join(", ");
      }
    },
  },
};
</script>
