<template>
  <!-- model表单数据对象 -->
  <el-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth">
    <el-form-item prop="currentValue" :label="element.label">
      <el-input-number v-model="shell.currentValue" :max="element.parameters.max" :min="element.parameters.min" :step="element.parameters.step" :precision="element.parameters.precision" :controls-position="element.parameters.controlsPosition" 
        :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange" :style="localStyle" :placeholder="element.parameters.defaultValue+''"> </el-input-number>
    </el-form-item>
  </el-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";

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
      this.setCurrentValue(this.value);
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
      // if(val != null){
      //   //this.data是pad-view里传来的currentValue，是表面的值
      //   this.shell.currentValue = this.data[this.element.property];
      // }
    },
    onFocus(event) {
      this.$emit("focus", event);
    },
    onBlur(event) {
      this.$emit("blur", event);
    },
    validate() {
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
        //<el-switch v-model="element.parameters.required"></el-switch>选了会生造一个required属性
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