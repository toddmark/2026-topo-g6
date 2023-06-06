<template>
  <div class="script-setting">
    <div class="script-wrapper clearfix">
      <div class="script-item" v-for="(method, index) in methods" :key="index">
        <span @click="openScript(method)" class="script-btn">{{ method }}</span>
      </div>
    </div>

    <el-dialog :visible.sync="script.visible" title="脚本" width="600" :close-on-click-modal="false">
      <editor v-model="script.text" @init="editorInit" lang="javascript" theme="chrome" min-width="1500" height="700"
        :options="{ enableBasicAutocompletion: true, enableSnippets: true, enableLiveAutocompletion: true, tabSize: 2 }">
      </editor>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="confirmScript">确 定</el-button>
        <el-button type="primary" @click="closeScript">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import warehouse from "@/app/form/material/warehouse.js";
import editor from "vue2-ace-editor";

export default {
  components: { editor },
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
      require: true
    },
    type: {
      require: true
    }
  },
  data() {
    return {
      methods: [],
      currentValue: null,
      script: {
        visible: false,
        method: "",
        text: "",
      },
    };
  },
  created() {
  },
  watch: {
    type: {
      handler(val) {
        if (val != null && val != "") {
          this.methods.splice(0, this.methods.length);
          if (val == "form") {
            this.methods.push("onLoad");
          } else {
            let config = warehouse.getConfig(val);
            let ks = config.scripts;
            if (ks != null && ks.length > 0) {
              for (let k of ks) {
                this.methods.push(k);
              }
            }
          }
        }
      },
      immediate: true,
    },
  },
  methods: {
    editorInit: function () {
      require("brace/mode/javascript");
      require("brace/snippets/javascript");
    },
    openScript(method) {
      this.script.method = method;
      if (this.value[method] == null) {
        this.script.text = "";
      } else {
        this.script.text = this.value[method].script;
      }
      this.script.visible = true;
    },
    confirmScript() {
      let obj = this.value[this.script.method];
      if (obj == null) {
        obj = { "parameters": "", "script": "" };
      }
      obj.script = this.script.text;
      this.$set(this.value, this.script.method, obj);
      this.closeScript();
    },
    closeScript() {
      this.script.method = "";
      this.script.text = "";
      this.script.visible = false;
    }
  },
  computed: {
  }
};
</script>
<style lang="scss">
.script-setting {

  .script-wrapper {
    .script-item {
      width: 49%;
      float: left;
      padding: 4px;
      .script-btn {
        display: inline-block;
        width: 100%;
        height: 32px;
        background: #5F6B7A;
        border-radius: 4px 4px 4px 4px;
        font-size: 14px;
        line-height: 32px;
        font-weight: 400;
        color: #FFFFFF;
        text-align: center;
        cursor: pointer;
      }
    }
  }
}
</style>
