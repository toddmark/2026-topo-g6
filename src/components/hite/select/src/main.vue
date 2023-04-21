<template>
  <el-select
    v-model="selValue"
    :placeholder="placeholder"
    :size="size"
    @change="changeHandle"
    :multiple="multiple"
    :disabled="disabled"
    :clearable="clearable"
    ref="selectEnum"
    :filterable="filterable"
    :remote="remote"
  >
    <el-option
      v-for="item in finalOptions"
      :key="item.value"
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
    first: {
      type: Boolean,
      default: false,
    },
    disabled: {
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
    ignore: {
      type: Array,
      default: () => [],
    },
  },

  data() {
    return {
      finalOptions: [],
      selValue: this.value + "",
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
    enum(val) {
      this.listDict();
    },
    disabled(val) {
      this.listDict();
    },
  },
  mounted() {
    this.listDict();
  },
  methods: {
    changeHandle(val) {
      //el-options只能放string，所以往回传时做处理
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      var enumValue = val;
      if (
        this.enum != "failed" &&
        this.enum != "" &&
        this.options.length == 0
      ) {
        if (dictionaryCache[this.enum].dataType == "number") enumValue = +val;
        if (dictionaryCache[this.enum].dataType == "boolean" && val == "true")
          enumValue = true;
        if (dictionaryCache[this.enum].dataType == "boolean" && val == "false")
          enumValue = false;
      }
      this.$emit("input", enumValue); //值回显父组件
      this.$emit("change", enumValue); // change事件
    },
    listDict() {
      //读不到enum属性，暂时没加key属性
      if (
        (this.enum == "failed" || this.enum == "") &&
        this.options.length != 0
      ) {
        this.finalOptions = [];
        for (let val of this.options) {
          if (typeof val === "object" && "value" in val) {
            this.finalOptions.push({ label: val.label, value: val.value });
          } else if (typeof val === "object" && "name" in val) {
            this.finalOptions.push({ label: val.label, value: val.name });
          } else {
            this.finalOptions.push({ label: val, value: val });
          }
        }
        //读不到option属性
      } else if (
        this.enum != "failed" &&
        this.enum != "" &&
        this.options.length == 0
      ) {
        //const dictionaryCache = JSON.parse(localStorage.getItem("dictionary"));
        const dictionaryCache = this.$store.getters.dictionaryInfo;
        let temp = dictionaryCache[this.enum].options;
        this.finalOptions = [];
        var map = new Map();
        for (let ign of this.ignore) {
          map.set(ign + "", true);
        }
        for (let val of temp) {
          if (typeof val === "object") {
            if (!map.get(val.value)) {
              this.finalOptions.push({
                label: val.label,
                value: val.value + "",
              });
            }
          } else {
            if (!map.get(val)) {
              this.finalOptions.push({ label: val, value: val + "" });
            }
          }
        }
        if (this.first == true && this.selValue == "") {
          this.selValue = temp[0].value;
          var enumValue = this.selValue;
          if (dictionaryCache[this.enum].dataType == "number")
            enumValue = +temp[0].value;
          if (
            dictionaryCache[this.enum].dataType == "boolean" &&
            temp[0].value == "true"
          )
            enumValue = true;
          if (
            dictionaryCache[this.enum].dataType == "boolean" &&
            temp[0].value == "false"
          )
            enumValue = false;
          this.$emit("input", enumValue); //值回显父组件
          this.$emit("change", enumValue); // change事件
        }
      } else if (
        (this.enum == "failed" || this.enum == "") &&
        this.options.length == 0
      ) {
        this.finalOptions = [];
        console.log("建议不要这样使用hiteselect组件:请直接自己写el-options");
      } else {
        this.$message({
          message: "hiteselect组件使用错误:",
          type: "error",
        });
      }
    },
  },
};
</script>