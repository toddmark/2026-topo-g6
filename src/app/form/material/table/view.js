
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import formService from '@/api/form/formService';
import formBody from "@/app/form/running/body.vue";
import objectPick from "@/app/form/running/pick.vue";
import scriptUtils from "@/app/form/service/scriptUtils";

export default {
  components: { formBody, objectPick },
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
        selection: [],
        tableConfig: null
      },
      shell: {
        currentValue: this.value,
      },
    };
  },
  created() {
    // this.setCurrentValue(this.value);
    formService.get(this.element.parameters.form).then(res => {
      if (res.status == 200) {
        this.formInstance = res.data;
        let actions = [];
        if (this.element.parameters.action.update === true) {
          actions.push({ name: "edit", label: "编辑", icon: "edit", act: this.rowAction, validate: this.actionValidate, hide: true });
        }
        if (this.element.parameters.action.delete === true) {
          actions.push({ name: "delete", label: "删除", icon: "delete", act: this.rowAction, validate: this.actionValidate, hide: true });
        }
        // actions.push({ name: "view", label: "查看", icon: "eye-open", act: this.rowAction });
        let operation = {
          actions: actions
        };

        let columns = this.__parseFormColumns(res.data.tableConfig.columns, operation);
        this.tableConfig = { selectMode: "none", columns: columns, operation: operation }
        this.tableHeight = "150px";
      } else {
        // this.$message.error("加载表单失败:" + res.message);
        this.$errorTip("加载表单失败:" + res.message);
      }
    }).catch(err => {
      // this.$message.error("加载表单失败:" + err);
      this.$errorTip("加载表单失败:" + err);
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
    actionValidate() {
      return this.localReadonly != true;
    },
    rowAction(row, index, action) {
      if (action == 'edit') {
        this.onEditClick(row, index);
      } else if (action == "view") {
        this.onViewClick(row, index);
      } else if (action == "delete") {
        this.onDeleteClick(row, index);
      } else {
        this.console.log(action)
      }
    },
    onAddClick() {
      this.add.show = true;
    },
    confirmAdd() {
      this.$refs.add_form.$validate().then(res => {
        this.saveAdd();
      }).catch(err => {
        this.$message.error("保存失败");
        this.$errorTip("保存失败");
        console.log(err);
      })
    },
    saveAdd() {
      // let arr = this.shell.currentValue;
      // console.log(arr)
      if (this.shell.currentValue == null) {
        this.shell.currentValue = [];
      }
      this.add.data.metaClass = this.element.parameters.meta;
      this.shell.currentValue.push(this.add.data);
      // this.shell.currentValue = arr;
      this.closeAdd();
    },
    closeAdd() {
      this.add.show = false;
      this.add.data = {};
    },
    onEditClick(row, index) {
      this.edit.data = JSON.parse(JSON.stringify(row));
      this.edit.index = index;
      this.edit.show = true;
    },
    confirmEdit() {
      this.$refs.edit_form.$validate().then(res => {
        this.saveEdit();
      }).catch(err => {
        // this.$message.error("保存失败");
        this.$errorTip("保存失败");
        console.log(err);
      })
    },
    saveEdit() {
      this.$set(this.shell.currentValue, this.edit.index, this.edit.data);
      this.closeEdit();
    },
    closeEdit() {
      this.edit.show = false;
      this.edit.data = {};
      this.edit.index = -1;
    },
    onViewClick(row, index) {
      this.view.data = JSON.parse(JSON.stringify(row));
      this.view.show = true;
    },
    closeView() {
      this.view.show = false;
      this.view.data = {};
    },
    onSelectClick() {
      this.select.show = true;
    },
    onSelectionChange(val) {
      this.select.selection = val;
    },
    confirmSelect() {
      let arr = this.shell.currentValue;
      if (arr == null) {
        arr = [];
      }
      for (let one of this.select.selection) {
        arr.push(one);
      }
      this.shell.currentValue = arr;
      this.closeSelect();
    },
    closeSelect() {
      this.select.show = false;
      this.select.selection = [];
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
    creatable() {
      return this.element.parameters.action.create === true;
    },
    selectable() {
    }
  },
};