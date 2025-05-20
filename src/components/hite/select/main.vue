<template>
  <el-select v-model="selValue" :placeholder="placeholder" :size="size" @change="onChange" @clear="clear" @blur="blur" :multiple="multiple"
    :collapse-tags="collapseTags" :disabled="disabled" :clearable="clearable" :allow-create="allowCreate"
    :default-first-option="defaultFirstOption" ref="selectEnum" :filterable="filterable" :remote="remote" :popper-append-to-body="popperAppendToBody"
    :class="['hite-select', { 'no-clear': !clearable  }]" :popper-class="popperClass ? popperClass + ' hite-select-popper' : 'hite-select-popper'
      ">
    <el-option v-for="item in finalOptions" :key="item.value" :label="item.label" :value="item.value" :disabled="item.disabled"></el-option>
    <slot></slot>
  </el-select>
</template>

<script>
export default {
  name: "hite-select",
  model: {
    prop: 'value',
    event: 'change'
  },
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
    isNullOnEmpty: {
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
    diabledEnumValues: { // 不可选的枚举值
      type: Array,
      default: () => [],
    },
    popperAppendToBody: {
      type: Boolean,
      default: true,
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
      this.disabledEnumTags();
    },
    selValue(val) {
      this.$emit("input", val); //值回显父组件
      this.$emit("change", val); // change事件
    },
    options(val) {
      this.listDict();
      this.disabledEnumTags();
    },
    enum(val) {
      this.listDict();
      this.disabledEnumTags();
    },
    disabled(val) {
      this.listDict();
      this.disabledEnumTags();
    },
    ignore(val) {
      this.listDict();
      this.disabledEnumTags();
    },
  },
  mounted() {
    this.listDict();
    this.disabledEnumTags();
  },
  methods: {
    onChange(val) {
      this.dispatch('ElFormItem', 'el.form.change', [val]);
      this.$emit("handle-change", val);
    },
    clear() {
      if (this.isNullOnEmpty) {
        this.selValue = null;
      }
    },
    blur() {
      this.$emit("blur");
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
            this.finalOptions.push({ label: val.label, value: val.value, disabled: val.disabled });
          } else if (typeof val === "object" && "name" in val) {
            this.finalOptions.push({ label: val.label, value: val.name, disabled: val.disabled });
          } else {
            this.finalOptions.push({ label: val, value: val, disabled: val.disabled });
          }
        }
        if (
          this.first == true &&
          (this.selValue == null || this.selValue === "" || (this.multiple && this.selValue.length == 0))
        ) {
          if(this.multiple) {
            this.selValue = [this.finalOptions[0].value];
          } else {
            this.selValue = this.finalOptions[0].value;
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
          let enumValue = this.changeType(
            dictionaryCache[this.enum],
            val.value
          );
          if (!map.get(enumValue)) {
            this.finalOptions.push({
              label: val.label,
              value: enumValue,
              disabled: this.diabledEnumValues && this.diabledEnumValues.length > 0 && this.diabledEnumValues.includes(enumValue)? true: false
            });
          }
        }
        if (
          this.first == true &&
          (this.selValue == null || this.selValue === "" || (this.multiple && this.selValue.length == 0))
        ) {
          let enumValue = this.changeType(
            dictionaryCache[this.enum],
            temp[0].value
          );
          if(this.multiple) {
            this.selValue = [enumValue];
          } else {
            this.selValue = enumValue;
          }
        }
      } else if (
        (this.enum == "failed" || this.enum == "") &&
        this.options.length == 0
      ) {
        this.finalOptions = [];
        // console.log("建议不要这样使用hiteselect组件:请直接自己写el-options");
      } else {
        this.$message({
          message: "hiteselect组件使用错误:",
          type: "error",
        });
      }
    },
    selectAll() {
      if (this.multiple) {
        this.selValue = this.finalOptions.map((item) => item.value);
      }
    },
    disabledEnumTags() {
      if(this.multiple && this.diabledEnumValues && this.diabledEnumValues.length > 0 && this.selValue && this.selValue.length > 0) {
        this.$nextTick(() => {
          const tags = this.$refs.selectEnum.$el.querySelectorAll('.el-select__tags .el-tag')
          this.selValue.forEach((v, index) => {
            if(this.diabledEnumValues.includes(v)) {
              const closeEl = tags[index].querySelector(".el-tag__close");

              if (closeEl) {
                closeEl.style.display = "none";
              }
            }
          })
        })
      }
    }
  },
};
</script>
