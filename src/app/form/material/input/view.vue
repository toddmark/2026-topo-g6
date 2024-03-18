<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" prop="currentValue">
      <el-input v-if="localParameters.inputType == 'textarea'" v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange"
        type="textarea" :autosize="autosize" :style="localStyle" :maxlength="maxlength" style="margin-top: 4px">
      </el-input>
      <el-input v-else-if="localParameters.inputType == 'password'" v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange"
      :style="localStyle" :maxlength="maxlength"
        show-password style="margin-top: 4px"></el-input>
      <el-input v-else v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur"
        @change="onChange" :style="localStyle" :maxlength="maxlength" style="margin-top: 4px"></el-input>
    </hite-form-item>
  </hite-form>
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
        currentValue: null,
      },
    };
  },
  created() {
      this.setCurrentValue(this.value);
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
            if(valid){
              resolve(valid);
            }else{
              reject(info);
            }
            })
            .catch((res, info) => {
              reject(res);
            });
        } else {
          resolve(true);
        }
      });
    },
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
      console.log(rules);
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
    maxlength(){
      if(this.localParameters.max > 0){
        return this.localParameters.max;
      }
      return null;
    }
  },
};
</script>