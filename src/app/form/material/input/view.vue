<template>
  <el-form ref="control_view" :model="shell" :rules="rules">
    <el-form-item v-if="element.parameters.inputType == 'textarea'" prop="currentValue" :label="label">
      <el-input v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange"
        type="textarea" :autosize="autosize">
      </el-input>
    </el-form-item>
    <el-form-item v-else-if="element.parameters.inputType == 'password'" prop="currentValue" :label="label">
      <el-input v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange"
        show-password></el-input>
    </el-form-item>
    <el-form-item v-else prop="currentValue" :label="label">
      <el-input v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur"
        @change="onChange"></el-input>
    </el-form-item>
  </el-form>
</template>

<script>
import mixins from "../mixins.js";

export default {
  mixins: [mixins],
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
    formData: {
      required: false,
    },
    parameters: {
      required: false,
      type: Object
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
    autosize() {
      return {
        minRows: this.element.parameters.rows,
        maxRows: this.element.parameters.rows,
      };
    },
    rules() {
      let rules = JSON.parse(JSON.stringify(this.element.rules));
      if (rules.currentValue.length > 1) {
        if (rules.currentValue[1].pattern == "") {
          rules.currentValue.splice(1, 1);
        }
        if (this.element.parameters.required) {
          rules.currentValue[0].required = true;
        }
      }
      return rules;
    },
  },
};
</script>