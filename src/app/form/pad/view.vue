<template>
  <el-col>
    <el-col v-if="depth > 10" class="blank_pad">
      <div class="blank">表单嵌套深度超过10, 不予显示</div>
    </el-col>
    <el-col v-else>
      <component :is="element.view" ref="viewpad" v-show="show" :inSight="inSight" :element="element" :depth="depth" 
        v-model="currentValue" :data-id="dataId" :data-class="dataClass" :formData="formData"
        :fields="fields" :scriptTree="scriptTree" :isWorkflow="isWorkflow" :mode="mode" :orphanage.sync="orphanageL" :readonly="localReadonly"
        @delete="onDelete" @focus="onFocus" @blur="onBlur" @change="onChange" @action="customAction" @dirty="onDirty">
      </component>
    </el-col>
  </el-col>
</template>

<script>
import scriptUtils from "@/app/form/service/scriptUtils";

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    propertyName: {},
    element: {
      required: false,
      type: Object,
    },
    depth: {
      type: Number,
      default() {
        return 1;
      },
    },
    fields: {
      required: false,
    },
    acl: {
      required: false,
    },
    isWorkflow: {
      required: false,
    },
    mode: {
      required: false,
    },
    inSight: {
      type: Boolean,
      required: false,
      default: function () {
        return true;
      },
    },
    readonly: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
    scripts: {
      required: false,
      type: Object,
    },
    scriptTree: {
      required: false,
      type: Object,
    },
    formData: {
      type: Object,
    },
    dataId: {
      required: false,
    },
    dataClass: {
      required: false,
    },
    orphanage: {
      required: false,
    },
  },
  data() {
    return {
      currentValue: null,
      scriptMap: {},
      orphanageL: this.orphanage,
    };
  },
  created() {
    this.currentValue = this.value;
    if (this.scripts != null) {
      this.scriptMap = this.scripts;
    }
    this.field.value = this.currentValue;
  },
  watch: {
    value: {
      handler(val) {
        this.currentValue = val;
        this.field.value = val;
      },
      deep: true,
    },
    currentValue(val) {
      this.field.value = val;
      this.$emit("change", val, this.field.bindName);
    },
    orphanage: {
      handler(val) {
        this.orphanageL = val;
      },
      deep: true,
    },
    orphanageL: {
      handler(val) {
        this.$emit("update:orphanage", val);
      },
      deep: true,
    },
  },
  components: {},
  methods: {
    onDelete(item) {
      this.$emit("delete", item, this.propertyName);
    },
    onFocus(event) {
      scriptUtils.runScript(
        this.scriptTree,
        this.scriptMap,
        "focus",
        this.getMode(),
        this.$store.state.user,
        this.fields,
        this.formData,
        "event",
        event,
        null,
        this.orphanage,
        this.callback,
        { message: this.$message, fresh: this.$forceUpdate }
      );
    },
    onBlur(event) {
      scriptUtils.runScript(
        this.scriptTree,
        this.scriptMap,
        "blur",
        this.getMode(),
        this.$store.state.user,
        this.fields,
        this.formData,
        "event",
        event,
        null,
        this.orphanage,
        this.callback,
        { message: this.$message, fresh: this.$forceUpdate }
      );
    },
    onChange(val, info) {
      scriptUtils.runScript(
        this.scriptTree.custom_functions,
        this.scriptMap,
        "change",
        this.getMode(),
        this.$store.state.user,
        this.fields,
        this.formData,
        "val",
        val,
        info,
        this.orphanage,
        this.callback,
        { message: this.$message, fresh: this.$forceUpdate }
      );
      let o = JSON.parse(JSON.stringify(this.orphanage));
      this.$emit("update:orphanage", o);
      this.$emit("dirty", val);
    },
    onDirty(){
      this.$emit("dirty");
    },
    customAction(action, info) {
      let start = action + "(";
      let text = null;
      if(this.scriptTree != null && this.scriptTree.custom_functions != null){
        let ks = Object.keys(this.scriptTree.custom_functions);
        for(let k of ks){
          if(k.startsWith(start)){
            text = this.scriptTree.custom_functions[k];
            break;
          }
        }
      }
      if (text != null) {
        scriptUtils.runCustomFunction(
          text,
          "custom",
          this.getMode(),
          this.$store.state.user,
          this.fields,
          this.formData,
          "action",
          action,
          info,
          this.orphanage,
          this.callback,
          { message: this.$message, fresh: this.$forceUpdate }
        );
      }
    },
    validate() {
      if (
        this.scriptMap != null &&
        this.scriptMap.validate != null &&
        this.scriptMap.validate != ""
      ) {
        let scriptText = scriptUtils.getScriptText(
          this.scriptMap["validate"],
          this.scriptTree.custom_functions
        );
        return scriptUtils.runValidate(
          scriptText,
          this.getMode(),
          this.$store.state.user,
          this.fields,
          this.formData,
          this.orphanage,
          { message: this.$message, fresh: this.$forceUpdate }
        );
      } else if (
        this.$refs.viewpad != null &&
        this.$refs.viewpad.validate != null &&
        this.field.hidden != true
      ) {
        return this.$refs.viewpad.validate();
      } else {
        return new Promise((resolve, reject) => {
          resolve(true);
        });
      }
    },
    callback(name, val) {
      this.orphanageL = Object.assign(this.orphanageL, val);
    },
    getMode() {
      let formMode = {
        id: this.formData.id,
      };
      if (this.mode != null) {
        if (typeof this.mode === "string") {
          formMode.type = this.mode;
        } else {
          formMode = this.mode;
        }
      }
      return formMode;
    },
  },
  computed: {
    show() {
      return this.field.hidden != true;
    },
    localReadonly(){
      return this.readonly;
    },
    currentUserName() {
      return this.$store.state.user.username;
    },
  },
};
</script>

<style lang="scss" scoped>
.blank_pad {
  height: 91px;
  background: #f5f7fa;
  border: 1px solid #cfd2d6;
  border-radius: 5px;
  display: flex;
  margin-bottom: 2px;

  .blank {
    vertical-align: middle;
    text-align: center;
    width: 100%;
    margin: auto;
    text-shadow: 1px 1px 1px #fff;
  }
}
</style>
