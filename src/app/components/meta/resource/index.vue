<template>
  <div>
    <hite-input
      v-if="disabled == true && value == 'Resource'"
      :value="'资源'"
      :readonly="true"
    ></hite-input>
    <el-cascader-panel
      v-if="panelMode"
      ref="casc"
      v-model="casValue"
      :options="options"
      :disabled="disabled"
      :root="root"
      :placeholder="placeholder"
      clearable
      :readonly="readonly"
      :props="{
        checkStrictly: true,
        emitPath: false,
        expandTrigger: 'hover',
        value: 'name',
        label: 'label',
        multiple: multiple,
      }"
      :show-all-levels="false"
      @change="changeHandle"
    >
      <slot></slot>
    </el-cascader-panel>
    <el-cascader
      v-else
      ref="casc"
      v-model="casValue"
      :options="options"
      :disabled="disabled"
      :root="root"
      :placeholder="placeholder"
      clearable
      :readonly="readonly"
      :props="{
        checkStrictly: true,
        emitPath: false,
        expandTrigger: 'hover',
        value: 'name',
        label: 'label',
        multiple: multiple,
      }"
      :show-all-levels="false"
      @change="changeHandle"
    >
      <slot></slot>
    </el-cascader>
  </div>
</template>


<script>
export default {
  name: "hite-cascader",
  props: {
    clearable: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    placeholder: {
      type: String,
      default: "",
    },
    value: {
      type: [String, Array],
      default: "",
    },
    root: {
      type: String,
      default: "",
    },
    showRoot: {
      type: Boolean,
      default: false,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    panelMode: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      casValue: "",
      options: [],
    };
  },
  watch: {
    value: {
      handler(val) {
        this.casValue = val;
      },
      immediate: true,
    },
    root: {
      handler(val) {
        this.getData();
      },
      immediate: true,
    },
  },
  created() {},
  mounted() {},
  methods: {
    changeHandle(val) {
      if (!this.multiple) this.$refs.casc.dropDownVisible = false;
      this.$emit("input", val);
      let meta = this.__getMetaClass(val);
      this.$emit("change", val);
    },
    getData() {
      let rt = this.root == "" ? "Resource" : this.root;
      console.log(rt);
      let res = this.__getMetaClass(rt);
      this.options.splice(0, this.options.length);
      if (res && res.children && res.children.length > 0) {
        this.options = this.getTreeData(res.children);
      }
    },
    //需要去循环封装好的数据，将没有值的children设置为undefined，这样就可以解决显示"没有数据"的问题
    getTreeData(data) {
      for (var i = 0; i < data.length; i++) {
        if (!data[i].children || data[i].children.length < 1) {
          data[i].children = undefined;
        } else {
          this.getTreeData(data[i].children);
        }
      }
      return data;
    },
  },
};
</script>
