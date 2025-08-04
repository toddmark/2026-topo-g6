<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" prop="currentValue">
      <el-input v-if="localParameters.inputType == 'textarea'" v-model="shell.currentValue" :disabled="localReadonly"
        @focus="onFocus" @blur="onBlur" @change="onChange" type="textarea" :autosize="autosize" :style="localStyle"
        :maxlength="maxlength">
      </el-input>
      <el-input v-else-if="localParameters.inputType == 'password'" v-model="shell.currentValue"
        :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange" :style="localStyle"
        :maxlength="maxlength" show-password></el-input>
      <div style="display: flex;" v-else>
        <el-input v-if="localReadonly || showConvertValue" :value="formatValue" disabled @focus="onFocus" @blur="onBlur"
          @change="onChange" :style="localStyle" :maxlength="maxlength"  style="flex: 1;"></el-input>
        <el-input v-else v-model="shell.currentValue" @focus="onFocus" @blur="onBlur"
          @change="onChange" :style="localStyle" :maxlength="maxlength"  style="flex: 1;"></el-input>
        <div class="convertBtn" v-if="element.parameters.unitConvert && !localReadonly" :title="showConvertValue? '显示原始值': '显示转换值'" @click="showConvertValue = !showConvertValue">
          <i class="iconfont" style="font-size: 16px; line-height: 30px;">{{showConvertValue? '&#xe6dc;': '&#xe6db;'}}</i>
        </div>
      </div>
    </hite-form-item>
  </hite-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import scriptUtils from "@/app/form/service/scriptUtils";
import { getStringValue } from "./util";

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
    },
    mode: {
    },
    form: {
    },
    data: {
    },
    readonly: {
      type: Boolean,
      default: function () {
        return false;
      },
    },
    hidden: {
      type: Boolean,
      default: function () {
        return false;
      },
    },
  },
  data() {
    return {
      shell: {
        currentValue: getStringValue({ value: this.value }),
      },
      showConvertValue: false,
    };
  },
  created() {
    // this.setCurrentValue(this.value);
  },
  watch: {
    value(val) {
      this.setCurrentValue(val);
    },
    "shell.currentValue": {
      handler(val) {
        this.$emit("change", val);
      }
    },
  },
  methods: {
    setCurrentValue(val) {
      this.shell.currentValue = getStringValue({ value: val });
    },
    onFocus(event) {
      this.$emit("focus", event);
    },
    onBlur(event) {
      this.$emit("blur", event);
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
    autosize() {
      return {
        minRows: this.localParameters.rows,
        maxRows: this.localParameters.rows,
      };
    },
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
    maxlength() {
      if (this.localParameters.max > 0) {
        return this.localParameters.max;
      }
      return null;
    },
    label() {
      if (this.labelPosition == "hidden") {
        return "";
      } else {
        if(this.localReadonly || this.showConvertValue) {
          return this.element.label
        } else {
          return this.element.parameters.unit != null && this.element.parameters.unit !== ''? this.element.label + '('+ this.element.parameters.unit +')': this.element.label;
        }
      }
    },
    formatValue() {
      if(this.localReadonly || this.showConvertValue) {
        if(this.element.parameters.unit != null && this.element.parameters.unit !== '' && this.shell.currentValue != null && this.shell.currentValue !== '') {
          return this.__tFormatUnit({value: this.shell.currentValue, unit: this.element.parameters.unit})
        } else {
          return this.shell.currentValue
        }
      } else {
        return this.shell.currentValue
      }
    }
  },
};
</script>
<style lang="scss" scoped>
  .convertBtn {
    margin-left: 4px;
    cursor: pointer;
    height: 32px;
    text-align: center;
    padding-left: 12px;
    padding-right: 12px;
    border-radius: 4px;
    border: 1px solid var(--basic-border-color);
    color: #39adff;
  }
</style>
