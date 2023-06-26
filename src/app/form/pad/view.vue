<template>
  <el-col v-show="!localHidden">
    <el-col v-if="depth > 10" class="blank_pad">
      <div class="blank">表单嵌套深度超过10, 不予显示</div>
    </el-col>
    <el-col v-else>
      <component v-if="isGroup" :is="view" v-model="currentValue" :data="currentValue" :element="element" :form="form"
        :temp="temp" :mode="mode" :depth="depth" :hidden="!localHidden" :readonly="localReadonly" @focus="onFocus"
        @blur="onBlur" @change="onChange" @dirty="onDirty" ref="viewpad">
      </component>
      <component v-else-if="this.element.property == null || this.element.property == ''" :is="view"
        v-model="temp[element.name]" :data="currentValue" :element="element" :form="form" :mode="mode" :temp="temp"
        :depth="depth" :hidden="localHidden" :readonly="localReadonly" @focus="onFocus" @blur="onBlur" @change="onChange"
        @dirty="onDirty" ref="viewpad">
      </component>
      <component v-else :is="view" v-model="currentValue[element.property]" :data="currentValue" :element="element"
        :form="form" :temp="temp" :mode="mode" :depth="depth" :hidden="localHidden" :readonly="localReadonly"
        @focus="onFocus" @blur="onBlur" @change="onChange" @dirty="onDirty" ref="viewpad">
      </component>
    </el-col>
  </el-col>
</template>

<script>
import formUtils from "@/app/form/service/formUtils";
import scriptUtils from "@/app/form/service/scriptUtils";
import warehouse from "@/app/form/material/warehouse.js";

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    element: {
      required: false,
      type: Object,
    },
    mode: {
      required: true,
    },
    form: {
      required: false,
    },
    temp: {
      required: false,
    },
    depth: {
      type: Number,
      default() {
        return 1;
      },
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
      currentValue: null,
      scriptMap: {},
      tp: null,
    };
  },
  created() {
    this.currentValue = this.value;
    if (this.scripts != null) {
      this.scriptMap = this.scripts;
    }
  },
  watch: {
    value: {
      handler(val) {
        this.currentValue = val;
      },
      deep: true,
    },
    currentValue(val) {
      this.$emit("change", val);
    },
  },
  components: {},
  methods: {
    onFocus(event) {
      scriptUtils.elementScript(this.element, "focus", event, this.form.scripts, this.currentValue, this.getMode());
    },
    onBlur(event) {
      scriptUtils.elementScript(this.element, "blur", event, this.form.scripts, this.currentValue, this.getMode());
    },
    onChange(val) {
      // scriptUtils.elementScript(this.element, "change", val, this.form.scripts, this.currentValue, this.getMode());
      this.$emit("dirty", val);
    },
    onDirty() {
      this.$emit("dirty");
    },
    $validate() {
      if (this.$refs.viewpad != null && this.$refs.viewpad.$validate != null && this.localHidden != true) {
        return new Promise((resolve, reject) => {
          this.$refs.viewpad.$validate().then(res => {
            resolve(res);
          }).catch(err => {
            reject(err);
          });
        });
      } else {
        return new Promise((resolve, reject) => {
          resolve(true);
        });
      }
    },
    getMode(action) {
      let mode = JSON.parse(JSON.stringify(this.mode));
      if (mode.type == "edit") {
        mode.id = this.currentValue.id;
      }
      mode.action = action;
    },
  },
  computed: {
    isGroup() {
      return formUtils.isGroupType(this.element.type);
    },
    view() {
      let config = warehouse.getConfig(this.element.type);
      return config.view;
    },
    localHidden() {
      if (this.hidden == true) {
        return true;
      }

      if (this.element.hidden == true) {
        return true;
      }
      return false;
    },
    localReadonly() {
      if (this.readonly == true) {
        return true;
      }

      if (this.element.readonly == true) {
        return true;
      }
      return false;
    },
  },
};
</script>

<style lang="scss" scoped>
.blank {
  height: 91px;
  background: #f5f7fa;
  border: 1px solid #cfd2d6;
  border-radius: 5px;
  display: flex;
  margin-bottom: 2px;
  vertical-align: middle;
  text-align: center;
  width: 100%;
  margin: auto;
  text-shadow: 1px 1px 1px #fff;
}
</style>
