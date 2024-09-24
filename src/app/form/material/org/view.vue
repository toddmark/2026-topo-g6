<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" prop="currentValue">
      <hite-organization v-model="shell.currentValue" @change="onChange" :disabled="localReadonly" clearable>
      </hite-organization>
    </hite-form-item>
  </hite-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import scriptUtils from "@/app/form/service/scriptUtils";
import OrgTree from '@/app/components/orgTree'

export default {
  mixins: [mixins, viewMixins],
  components: { OrgTree },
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
    if (v == null || v === '') {
      v = this.element.parameters.defaultValue || null;
    }
    return {
      shell: {
        currentValue: v == null? null: v
      },
      department: {
        visible: false,
        tempDepartmentId: null
      }
    };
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
      if(val == null){
        this.shell.currentValue = null;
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
    },
    nodeClick(data) {
      this.department.tempDepartmentId = data.id
    },
    openDepartmentDialog() {
      this.department.tempDepartmentId = this.shell.currentValue
      this.department.visible = true
    },
    closeDepartmentDialog() {
      this.department.tempDepartmentId = null
      this.department.visible = false
    },
    confirmDepartment() {
      if (this.department.tempDepartmentId == null) {
        this.$message({
          message: '请选择组织',
          type: 'warning'
        });
        return
      }
      this.department.visible  = false
      this.setCurrentValue(this.department.tempDepartmentId)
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
      if (rules.currentValue.length > 0) {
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
