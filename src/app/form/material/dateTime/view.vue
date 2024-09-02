<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" prop="currentValue">
      <el-date-picker v-if="localParameters.type == 'dateTime'" v-model="shell.currentValue"
        value-format="yyyy-MM-dd HH:mm:ss" :disabled="localReadonly" @focus="onFocus" type="datetime"
        :style="localStyle">
      </el-date-picker>
      <el-date-picker v-else v-model="shell.currentValue" value-format="yyyy-MM-dd" :disabled="localReadonly"
        @focus="onFocus" type="date" :style="localStyle">
      </el-date-picker>
    </hite-form-item>
  </hite-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import moment from "moment";
import scriptUtils from "@/app/form/service/scriptUtils";

export default {
  mixins: [mixins, viewMixins],
  components: {},
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {},
    element: {
      required: false,
    },
    mode: {
      required: true,
    },
    form: {
      required: false,
    },
    data: {
      required: false,
    },
    readonly: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
    hidden: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
  },
  data() {
    return {
      shell: {
        currentValue: null,
      },
    };
  },
  created() {
    console.log(typeof this.value);
    this.setCurrentValue(this.value);
  },
  watch: {
    value(val) {
      this.setCurrentValue(val);
    },
    "shell.currentValue": {
      handler(val) {
        let res = null;
        if (this.element.parameters.dataType == "TIMESTAMP") {
          res = new Date(val).valueOf();
        } else {
          res = val;
        }
        this.$emit("change", res);
      },
    },
  },
  methods: {
    // 时间格式化为：yyyy-MM-dd HH:mm:ss
    dateTimeFormat(time) {
      return format(time, "yyyy-MM-dd HH:mm:ss");
    },
    timestampToDate(str) {
      return moment(str).format("YYYY-MM-DD HH:mm:ss");
    },
    setCurrentValue(val) {
      //如果多个时间选择器绑定了同一个字段就会有问题
      //当overview.js里的object里没传值过来时
      if (typeof this.value == "undefined") {
        //当选了默认值时直接传回去
        //this.shell.currentValue必须是string，传回去的格式不一定
        if (this.element.parameters.dataType == "TIMESTAMP") {
          if (this.element.parameters.defaultValue == "now") {
            this.shell.currentValue = new Date().valueOf();
            this.$emit("change", this.shell.currentValue);
            this.shell.currentValue = this.timestampToDate(
              this.shell.currentValue
            );
          } else {
            this.shell.currentValue = "";
            this.$emit("change", null);
          }
        } else {
          if (this.element.parameters.defaultValue == "now") {
            this.shell.currentValue = new Date().valueOf();
            this.shell.currentValue = this.timestampToDate(
              this.shell.currentValue
            );
            this.$emit("change", this.shell.currentValue);
          } else {
            this.shell.currentValue = "";
            this.$emit("change", "");
          }
        }
      }
      //如果传过来的是number型
      if (typeof this.value == "number") {
        this.shell.currentValue = this.timestampToDate(this.value);
      }
      if (typeof this.value == "string") {
        var reg =
          /^[1-9]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[1-2][0-9]|3[0-1])\s+(20|21|22|23|[0-1]\d):[0-5]\d:[0-5]\d$/;
        var regExp = new RegExp(reg);
        if (!regExp.test(val) && val != "") {
          this.$message({
            message: "传入时间格式出错",
            type: "error",
          });
        }
        this.shell.currentValue = this.value;
      }
    },
    onFocus(event) {
      this.$emit("focus", event);
    },
    $validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.control_view;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
            if (valid) {
              resolve(valid);
            } else {
              reject(info);
            }
          })
        } else {
          resolve(true);
        }
      });
    },
    selectValidate(rule, value, callback) {
      if(this.element.scripts && this.element.scripts["validate"] && this.element.scripts["validate"].script) {
        const p = new Promise((resolve, reject) => {
          new Function("value", "form", "formValue", "mode", "utils", "resolve", "reject",
          this.element.scripts["validate"].script)(this.shell.currentValue, this.form, this.data, this.mode, scriptUtils.getUtils(), resolve, reject)
        })
        p.then(() => {
          callback()
        }).catch(e => {
          callback(new Error(e));
        })
      } else {
        callback()
      }
    }
  },
  computed: {
    rules() {
      let rules = JSON.parse(JSON.stringify(this.element.rules));
      if (rules.currentValue.length > 1) {
        if (rules.currentValue[1].pattern == "") {
          rules.currentValue.splice(1, 1);
        }
        if (this.localParameters.required) {
          rules.currentValue[0].required = true;
        }
      }
      if(this.element.scripts && this.element.scripts["validate"] && this.element.scripts["validate"].script) {
        if(!rules.currentValue) {
          rules.currentValue = []
        }
        rules.currentValue.push({
          validator: this.selectValidate,
          trigger: 'change'
        })
      }
      return rules;
    },
  },
};
</script>