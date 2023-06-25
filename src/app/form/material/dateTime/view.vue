<template>
  <el-form
    ref="control_view"
    :model="shell"
    :rules="rules"
    :label-width="labelWidth"
  >
    <el-form-item
      v-if="localParameters.type == 'dateTime'"
      prop="currentValue"
      :label="element.label"
    >
      <el-date-picker
        v-model="shell.currentValue"
        value-format="yyyy-MM-dd HH:mm:ss"
        :disabled="localReadonly"
        @focus="onFocus"
        type="datetime"
        :style="localStyle"
      >
      </el-date-picker>
    </el-form-item>
    <el-form-item v-else prop="currentValue" :label="element.label">
      <el-date-picker
        v-model="shell.currentValue"
        value-format="yyyy-MM-dd"
        :disabled="localReadonly"
        @focus="onFocus"
        type="date"
        :style="localStyle"
      >
      </el-date-picker>
    </el-form-item>
  </el-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import moment from "moment";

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
        if (this.element.parameters.dataType == "timestamp") {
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
        if (this.element.parameters.dataType == "timestamp") {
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
        if (!regExp.test(val) && val !="") {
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
          v.validate()
            .then((valid, info) => {
              resolve(valid);
            })
            .catch((err) => {
              reject(err);
            });
        } else {
          resolve(true);
        }
      });
    },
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
      return rules;
    },
  },
};
</script>