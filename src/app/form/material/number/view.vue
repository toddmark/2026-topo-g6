<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" prop="currentValue">
      <el-input-number v-model="shell.currentValue" :max="element.parameters.max" :min="element.parameters.min"
        :step="element.parameters.step" :precision="element.parameters.precision"
        :controls="element.parameters.controls" :controls-position="element.parameters.controlsPosition"
        :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange" :style="localStyle"
        style="width:100%"></el-input-number>
    </hite-form-item>
  </hite-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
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
    let v = this.value;
    if (v == null && this.element.parameters.defaultValue != null && this.element.parameters.defaultValue != '') {
      v = this.element.parameters.defaultValue;
      v = Number(v);
    }
    return {
      shell: {
        currentValue: v,
      },
    };
  },
  created() {
  },
  activated() {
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
      this.shell.currentValue = val;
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
    rules() {
      let rules = JSON.parse(JSON.stringify(this.element.rules));
      //<hite-switch v-model="element.parameters.required"></hite-switch>选了会生造一个required属性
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