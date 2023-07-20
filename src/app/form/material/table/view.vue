<template>
  <el-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth">
    <el-form-item prop="currentValue" :label="element.label">
      <hite-static-table v-if="tableConfig != null" ref="table" :config="tableConfig" :value="shell.currentValue"></hite-static-table>
    </el-form-item>
  </el-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import formUtils from "@/app/form/service/formUtils";
import formService from '@/api/form/formService';

export default {
  mixins: [mixins, viewMixins],
  components: {},
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {
      type: [Object, Array]
    },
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
      tableConfig: null,
      shell: {
        currentValue: null,
      },
    };
  },
  created() {
      this.setCurrentValue(this.value);
      formService.get(this.element.parameters.form).then( res => {
        if(res.status == 200){
          this.tableConfig = formUtils.parseTableConfig(res.data.tableConfig, this.rowAction);
        }else{
          this.$message.error("加载表单失败:" + res.message);
        }
      }).catch(err => {
        this.$message.error("加载表单失败:" + err);
      })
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
    rowAction(){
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
          v.validate()
            .then((valid, info) => {
              resolve(valid);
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
    },
    rules() {
      let rules = JSON.parse(JSON.stringify(this.element.rules));
      if (rules.currentValue.length > 1) {
        if (this.localParameters.required) {
          rules.currentValue[0].required = true;
        }
      }
      return rules;
    },
  },
};
</script>