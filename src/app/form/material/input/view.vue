<template>
  <el-form ref="control_view" :model="shell" :rules="rules" :label-width="localParameters.labelWidth">
    <el-form-item v-if="localParameters.inputType == 'textarea'" prop="currentValue" :label="element.label">
      <el-input v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange"
        type="textarea" :autosize="autosize" :style="localStyle">
      </el-input>
    </el-form-item>
    <el-form-item v-else-if="localParameters.inputType == 'password'" prop="currentValue" :label="element.label">
      <el-input v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange"
      :style="localStyle"
        show-password></el-input>
    </el-form-item>
    <el-form-item v-else prop="currentValue" :label="element.label">
      <el-input v-model="shell.currentValue" :disabled="localReadonly" @focus="onFocus" @blur="onBlur"
        @change="onChange"  :style="localStyle"></el-input>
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
      if(val != null){
        this.shell.currentValue = this.data[this.element.property];
      }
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
  },
};
</script>