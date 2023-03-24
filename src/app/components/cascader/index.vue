<template>
  <div class="cascader">
    <el-cascader
      ref="cascaderRef"
      v-model="casValue"
      :options="options"
      :disabled="disabled"
      :root="casroot"
      :placeholder="placeholder"
      :clearable="clearable"
      :readonly="readonly"
      :props="{
        checkStrictly: true,
        emitPath: false,
        expandTrigger: 'hover',
        value: 'name',
        label: 'label',
      }"
      :show-all-levels="false"
      @change="changeHandle"
    >
    <!-- :properties="casProperties" -->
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
      type: String,
      default: "",
    },
    root: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      casValue: "",
      casroot: this.root,
      options: [],
      //casProperties: [],
    };
  },
  watch: {
    value: {
      handler(val) {
        this.casValue = val;
      },
      immediate: true,
    },
  },
  created() {
    this.getData();
  },
  mounted() {},
  methods: {
    changeHandle(val) {
      //debugger;
      // 自动收到下拉框
      this.$refs.cascaderRef.dropDownVisible = false;
      this.$emit("input", val);
      this.$emit("change", val);
      // debugger;

      // let res = this.$store.getters.resourceInfo[val];
      // this.casProperties.splice(0, this.casProperties.length);
      // if (res.properties.length < 1){
      //   console.log("没有field不用传值");
      //   this.$emit("properties", []);
      // }
      // else {
      //   for (let val of res.properties)
      //     this.casProperties.push({ label: val.label, value: val.name });
      //   this.$emit("properties", this.casProperties);
      // }

      // debugger;
    },
    getData() {
      let res = null;
      if (this.root != "") res = this.$store.getters.resourceInfo[this.root];
      else res = this.$store.getters.resourceInfo["Resource"];
      //this.casProperties.splice(0, this.casProperties.length);
      this.options.splice(0, this.options.length);
      if (res && res.children && res.children.length > 0) {
        this.options = this.getTreeData(res.children);
        //this.options = this.getTreeData([res]);
      }
    },
    //需要去循环封装好的数据，将没有值的children设置为undefined，这样就可以解决显示"没有数据"的问题
    getTreeData(data) {
      for (var i = 0; i < data.length; i++) {
        if (!data[i].children || data[i].children.length < 1) {
          // children若为空数组，则将children设为undefined
          data[i].children = undefined;
        } else {
          // children若不为空数组，则继续 递归调用 本方法
          this.getTreeData(data[i].children);
        }
      }
      return data;
    },
  },
};
</script>

