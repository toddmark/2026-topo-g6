<template>
  <el-select
    v-model="selValue"
    :key="vDomKey ? vDomKey : Math.random()"
    :placeholder="placeholder"
    :size="size"
    @change="changeHandle"
    :multiple="multiple"
    :collapse-tags="collapseTags"
    :disabled="disabled"
    :clearable="clearable"
    :allow-create="allowCreate"
    :default-first-option="defaultFirstOption"
    ref="selectEnum"
    :filterable="filterable"
    :remote="remote"
    class="hite-select"
    :popper-class="
      popperClass ? popperClass + ' hite-select-popper' : 'hite-select-popper'
    "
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
    collapseTags: {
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
      type: String | Number | Boolean | Array,
      default: "",
    },
    // el-select的key
    vDomKey: {
      type: String,
      default: "",
    },
    ignore: {
      type: Array,
      default: () => [],
    },
    allowCreate: {
      type: Boolean,
      default: false,
    },
    defaultFirstOption: {
      type: Boolean,
      default: false,
    },
    popperClass: {
      type: String,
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
    enum(val) {
      this.listDict();
    },
    disabled(val) {
      this.listDict();
    },
    ignore(val) {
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
      this.dispatch('ElFormItem', 'el.form.change', [val]);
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
        if (
          this.first == true &&
          (this.selValue == null || this.selValue == "")
        ) {
          this.selValue = this.finalOptions[0].value;
          this.$emit("input", this.selValue); //值回显父组件
          this.$emit("change", this.selValue); // change事件
        }
        //读不到option属性
      } else if (
        this.enum != "failed" &&
        this.enum != "" &&
        this.options.length == 0
      ) {
        const dictionaryCache = this.$store.getters.dictionaryInfo;
        let temp = dictionaryCache[this.enum].options;
        this.finalOptions = [];
        var map = new Map();
        for (let ign of this.ignore) {
          map.set(ign, true);
        }
        for (let val of temp) {
          let enumValue = this.changeType(
            dictionaryCache[this.enum],
            val.value
          );
          if (!map.get(enumValue)) {
            this.finalOptions.push({
              label: val.label,
              value: enumValue,
            });
          }
        }
        if (
          this.first == true &&
          (this.selValue == null || this.selValue == "")
        ) {
          let enumValue = this.changeType(
            dictionaryCache[this.enum],
            temp[0].value
          );
          this.selValue = enumValue;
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
    changeType(val, enumValue) {
      if (val.dataType === "number") {
        enumValue = +enumValue;
      } else if (val.dataType === "boolean" && enumValue === "true") {
        enumValue = true;
      } else if (val.dataType === "boolean" && enumValue === "false") {
        enumValue = false;
      }
      return enumValue;
    },
  },
};
</script>
