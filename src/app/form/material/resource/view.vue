<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" prop="currentValue">
      <resource-picker v-model="shell.currentValue" :readonly="localReadonly" @change="onChange" @load="onLoad"
        :meta="element.parameters.meta" :ignore="element.parameters.ignore" :recheck="true" :showAdd="showAdd"></resource-picker>
    </hite-form-item>
  </hite-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import scriptUtils from "../../service/scriptUtils";

export default {
  mixins: [mixins, viewMixins],
  components: { resourcePicker },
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
    add: {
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
  watch: {
    value(val) {
      this.setCurrentValue(val);
    },
    // "shell.currentValue": {
    //   handler(val) {
    //     this.$emit("change", val);
    //   }
    // },
  },
  methods: {
    onLoad(params) {
      scriptUtils.elementScript(this.element, this.form, "load", null, params, null, this.data, this.mode, { vm: this });
    },
    onChange(val, content) {
      this.$emit("change", val, content);
      this.$refs.control_view.validate()
    },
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
          console.log("yyyy")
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
    showAdd() {
      if(this.add) {
        return true
      }
      if(this.element.parameters.add) {
        return true
      }
      return false
    }
  },
};
</script>
