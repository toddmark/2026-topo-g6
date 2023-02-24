<template>
  <el-select
    v-model="selValue"
    :placeholder="placeholder"
    :size="size"
    @change="changeHandle"
    :multiple="multiple"
    :disabled="disabled"
    :readonly="readonly"
    :clearable="clearable"
    ref="selectEnum"
    :filterable="filterable"
    :remote="remote"
  >
    <el-option
      v-for="item in finalOptions"
      :key="item.id"
      :label="item.label"
      :value="item.value"
    ></el-option>
    <slot></slot>
  </el-select>
</template>

<script>
export default {
  name: "hite-select",
  props: {
    multiple: {
      type: Boolean,
      default: false,
    },
    clearable: {
      type: Boolean,
      default: false,
    },
    filterable: {
      type: Boolean,
      default: false,
    },
    remote: {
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
    size: {
      type: String,
      default: "mini",
    },
    enum: {
      type: String,
      default: "failed",
    },
    options: {
      type: Array,
      default: () => [],
    },
    value: {
      type: String | Number | Boolean,
      default: "",
    },
  },

  data() {
    return {
      finalOptions: [],
      selValue: this.value,
    };
  },

  watch: {
    //1.监听v-model的值有变化，就随之变化，2.防止父组件的v-model是异步值
    value(val) {
      this.selValue = val;
      this.listDict();
    },
    options(val) {
      this.listDict();
    },
    disabled(val) {
      this.listDict();
    },
    readonly(val) {
      this.listDict();
    },
  },
  mounted() {
    this.listDict();
  },
  methods: {
    changeHandle(val) {
      this.$emit("input", val); //值回显父组件
      this.$emit("change", val); // change事件
    },
    listDict() {
      //dom去除el-icon-arrow-up的方法
      // if (this.disabled || this.readonly) {
      //   let rulesDom = this.$refs.selectEnum.$el.querySelector(
      //     ".el-input .el-input__suffix .el-input__suffix-inner .el-input__icon"
      //   );
      //   rulesDom.classList.remove("el-icon-arrow-up");
      // }
      //读不到enum属性，暂时没加key属性
      if (this.enum == "failed" && this.options.length != 0) {
        //console.log("1")
        this.finalOptions = [];
        for (let val of this.options) {
          if (typeof val === "object") {
            this.finalOptions.push({ label: val.label, value: val.value });
          } else {
            this.finalOptions.push({ label: val, value: val });
          }
        }

        //读不到option属性
      } else if (this.enum != "failed" && this.options.length == 0) {
        const dictionaryCache = JSON.parse(localStorage.getItem("dictionary"));
        let temp = dictionaryCache[this.enum].options;
        this.finalOptions = [];
        for (let val of temp) {
          if (typeof val === "object") {
            this.finalOptions.push({ label: val.label, value: val.value });
          } else {
            this.finalOptions.push({ label: val, value: val });
          }
        }
      } else if (this.enum == "failed" && this.options.length == 0) {
        console.log("建议不要这样使用hiteselect组件:");
      }
      //this.selValue = this.value;
      else {
        //console.log("4")
        this.$message({
          message: "hiteselect组件使用错误:",
          type: "error",
        });
      }
    },
  },
};
</script>