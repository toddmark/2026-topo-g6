<template>
  <el-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition" style="margin-right: 10px;">
    <!-- :style="{'margin-right': (labelPosition == 'hidden')? '20px': '100px'}"> -->
    <el-form-item :label="label" prop="currentValue">
      <hite-static-table v-if="tableConfig != null" ref="table" :config="tableConfig" :value="shell.currentValue">
        <template #headers v-if="!localReadonly">
          <a @click="onAddClick" style="margin-left: 12px; color: #39adff">
            <svg-icon v-if="element.parameters.action.create" @click="onAddClick" 
            icon-class="select-blue" style="width: 16px; height: 16px" class-name="select-blue"/>
            <span style="margin-left: 4px">选择</span></a>
          <a @click="onAddClick" style="margin-left: 12px; color: #39adff">
            <svg-icon v-if="element.parameters.action.create" @click="onAddClick" 
            icon-class="add" style="width: 16px; height: 16px" class-name="select-blue"/>
            <span style="margin-left: 4px">新增</span></a>
          <!-- <svg-icon v-if="element.parameters.action.create" @click="onAddClick" 
            icon-class="select" style="width: 16px; height: 16px" class-name="icon-search" /> -->
          <!-- <svg-icon v-if="element.parameters.action.create" @click="onAddClick" 
            icon-class="add" style="width: 16px; height: 16px" class-name="icon-search" /> -->
        </template>
      </hite-static-table>
    </el-form-item>
    <el-dialog :visible.sync="add.show" v-if="add.show" title="新增" width="65%" top="9vh"
      :close-on-click-modal="false" :close-on-press-escape="false">
      <form-body v-model="add.data" ref="add_form" :form="formInstance" :mode="{ type: 'add' }" style="height: 600px"></form-body>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeAdd">取消</el-button>
        <el-button type="primary" @click="confirmAdd">确定</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="edit.show" title="编辑" width="65%" top="9vh"
      :close-on-click-modal="false" :close-on-press-escape="false">
      <form-body v-model="edit.data" ref="edit_form" :form="formInstance" :mode="{ type: 'edit' }" style="height: 600px"></form-body>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeEdit">关闭</el-button>
        <el-button type="primary" @click="confirmEdit">确定</el-button>
      </span>
    </el-dialog>
  </el-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import formUtils from "@/app/form/service/formUtils";
import formService from '@/api/form/formService';
import formBody from "@/app/form/running/body.vue";

export default {
  components: { formBody },
  mixins: [mixins, viewMixins],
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
      formInstance: {},
      tableConfig: null,
      add: {
        show: false,
        data: {}
      },
      edit: {
        show: false,
        data: {},
        index: -1
      },
      view: {
        show: false,
        data: {}
      },
      select: {
        show: false,
        tableConfig: null
      },
      shell: {
        currentValue: null,
      },
    };
  },
  created() {
    this.setCurrentValue(this.value);
    formService.get(this.element.parameters.form).then(res => {
      if (res.status == 200) {
        this.formInstance = res.data;
        let operation = {
          actions: [
            { name: "edit", label: "编辑", icon: "account-edit", isPermission: 'false', act: this.rowAction },
            { name: "delete", label: "删除", icon: "account-del", isPermission: 'false', act: this.rowAction }]
        };
        this.tableConfig = formUtils.parseTableConfig(res.data.tableConfig, operation);
      } else {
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
    rowAction(row, index, action) {
      if(action == 'edit'){
        this.onEditClick(row, index);
      }else if(action == "delete"){
        this.onDeleteClick(row, index);
      }else{
        this.console.log(action)
      }
    },
    onAddClick() {
      this.add.show = true;
    },
    confirmAdd(){
      this.$refs.add_form.$validate().then(res => {
        this.saveAdd();
      }).catch(err => {
        this.$message.error("保存失败");
        console.log(err);
      })
    },
    saveAdd(){
      let arr = this.shell.currentValue;
      if(arr == null){
        arr = [];
      }
      this.add.data.metaClass = this.element.parameters.meta;
      arr.push(this.add.data);
      this.shell.currentValue = arr;
      this.closeAdd();
    },
    closeAdd(){
      this.add.show = false;
      this.add.data = {};
    },
    onEditClick(row, index) {
      this.edit.data = JSON.parse(JSON.stringify(row));
      this.edit.index = index;
      this.edit.show = true;
    },
    confirmEdit(){
      this.$refs.edit_form.$validate().then(res => {
        this.saveEdit();
      }).catch(err => {
        this.$message.error("保存失败");
        console.log(err);
      })
    },
    saveEdit(){
      this.$set(this.shell.currentValue, this.edit.index, this.edit.data);
      this.closeEdit();
    },
    closeEdit(){
      this.edit.show = false;
      this.edit.data = {};
      this.edit.index = -1;
    },
    onDeleteClick(row, index) {
      this.shell.currentValue.splice(index, 1);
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