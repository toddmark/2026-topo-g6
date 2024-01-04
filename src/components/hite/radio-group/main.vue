<template>
  <el-radio-group
    v-model="selValue"
    size="mini"
    :fill="fill"
    :textColor="textColor"
    :disabled="disabled"
    @change="changeHandle"
  >
  <template v-if="type=='button'">
    <el-radio-button :label="item.value" v-for="item in finalOptions" :key="item.value">{{ item.label }}</el-radio-button>
  </template>
  <template v-else>
    <el-radio :label="item.value" v-for="item in finalOptions" :key="item.value">{{ item.label }}</el-radio>
  </template>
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
      default: "medium",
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
    type: {
      type: String,
      default: "radio"
    }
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
        const dictionaryCache = this.$store.getters.dictionaryInfo;
        let temp = dictionaryCache[this.enum].options;
        this.finalOptions = [];
        var map = new Map();
        for (let ign of this.ignore) {
          map.set(ign, true);
        }
        for (let val of temp) {
          let enumValue = this.changeType(dictionaryCache[this.enum],val.value)
          if (!map.get(enumValue)) {
            this.finalOptions.push({
              label: val.label,
              value: enumValue,
            });
          }
        }
        if (this.first == true && (this.selValue == null || this.selValue == "")) {
          let enumValue = this.changeType(dictionaryCache[this.enum],temp[0].value)
          this.selValue = enumValue;
          this.$emit("input", enumValue); //值回显父组件
          this.$emit("change", enumValue); // change事件
        }
      } else if (
        (this.enum == "failed" || this.enum == "") &&
        this.options.length == 0
      ) {
        this.finalOptions = [];
        // console.log("直接写radio");
      } else {
        this.$message({
          message: "hiteradio组件使用错误:",
          type: "error",
        });
      }
    },

    changeType(val,enumValue) {
      if (val.dataType === "number"){
        enumValue = +enumValue;
      }
      if (val.dataType === "boolean" && enumValue === "true"){
        enumValue = true;
      }
      if (val.dataType === "boolean" && enumValue === "false"){
        enumValue = false;
      }
      return enumValue
    },
  },
};
</script>
