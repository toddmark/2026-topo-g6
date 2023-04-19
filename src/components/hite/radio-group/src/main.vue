<template>
  <el-radio-group
    v-model="selValue"
    :size="size"
    :fill="fill"
    :textColor="textColor"
    :disabled="disabled"
    @input="input"
    @change="changeHandle"
  >
    <el-radio :label="item.value" v-for="item in finalOptions" :key="item.value">{{ item.label }}</el-radio>
    <!-- <el-radio
      v-for="item in finalOptions"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    ></el-radio> -->
    <slot></slot>
  </el-radio-group>
</template>
<script>
export default {
  name: "HiteRadioGroup",
  componentName: "HiteRadioGroup",
  props: {
    value: {},
    fill: String,
    textColor: String,
    first: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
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
      selValue: this.value+"",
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
    input(val) {
      this.$emit("input", val);
    },
    changeHandle(val) {
      this.$emit("input", val); //值回显父组件
      this.$emit("change", val); // change事件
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
        if (this.first == true) {
          this.selValue = temp[0].label;
          this.$emit("input", this.selValue); //值回显父组件
          this.$emit("change", this.selValue); // change事件
        }
      } else if (
        (this.enum == "failed" || this.enum == "") &&
        this.options.length == 0
      ) {
        this.finalOptions = [];
        console.log("直接写radio");
      } else {
        this.$message({
          message: "hiteradio组件使用错误:",
          type: "error",
        });
      }
    },
  },
};
</script>