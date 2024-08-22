<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" prop="currentValue">
      <hite-ip v-model="shell.currentValue" :readonlys="[localReadonly, localReadonly, localReadonly, localReadonly]"
        @change="onChange" :style="localStyle"></hite-ip>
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
    return {
      shell: {
        currentValue: null
      },
    };
  },
  created() {
    let v = this.value;
    if (v == null || v == '') {
      v = this.element.parameters.defaultValue || null;
    }
    console.log("xxxx");
    this.setCurrentValue(v);
  },
  watch: {
    value(val) {
      console.log(val);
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
      if(val == null){
        this.shell.currentValue = "";
      }else{
        this.shell.currentValue = val;
      }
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
