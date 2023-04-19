<template>
  <!-- model表单数据对象 -->
  <el-form
    ref="control_view"
    :model="shell"
    :rules="rules"
    :label-width="labelWidth"
  >
    <!-- v-if="mode.type == 'overview' || mode.type == 'view'" -->
    <el-form-item
      v-if="localReadonly"
      prop="currentValue"
      :label="element.label"
    >
      <div v-html="shell.currentValue"></div>
    </el-form-item>
    <el-form-item v-else prop="currentValue" :label="element.label">
      <tinymce
        :height="300"
        v-model="shell.currentValue"
        :isReadOnly="localReadonly"
        @focus="onFocus"
        @blur="onBlur"
        @change="onChange"
        :style="localStyle"
      />
    </el-form-item>
  </el-form>
</template>
<!-- 测试用例<table style="border-collapse: collapse; width: 100%;">
  <tbody>
  <tr>
  <td style="width: 20%;">&nbsp;</td>
  <td style="width: 20%;">&nbsp;</td>
  </tr>
  </tbody>
  </table>
  <p>请输入</p> -->
<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import Tinymce from "@/components/element-admin/Tinymce";

export default {
  mixins: [mixins, viewMixins],
  components: { Tinymce },
  //子组件改变父组件的value，通过change方法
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
    if (this.value == "" || this.value == undefined)
      this.shell.currentValue = this.element.parameters.defaultValue;
  },
  watch: {
    value(val) {
      this.setCurrentValue(val);
    },
    "shell.currentValue": {
      handler(val) {
        this.$emit("change", val);
      },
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