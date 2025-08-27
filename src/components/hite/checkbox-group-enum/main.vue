<template>
  <el-checkbox-group
    v-model="selValue"
    :disabled="disabled"
    :min="min"
    :max="max"
    :size="size"
    :fill="fill"
    :textColor="textColor"
    @change="change"
    class="hite-check-group"
  >
    <el-checkbox :label="item.value" v-for="item in checkOptions" :key="item.value">{{ item.label }}</el-checkbox>
  </el-checkbox-group>
</template>

<script>
  export default {
    name: 'HiteCheckboxGroupEnum',
    model: {
      prop: ["value"],
      event: ["change"],
    },
    props: {
      value: Array,
      disabled: Boolean,
      min: Number,
      max: Number,
      size: String,
      fill: String,
      ignore: {
        type: Array,
        default: () => [],
      },
      textColor: String,
      enum: String,
    },
    data() {
      return {
        checkOptions: [],
        selValue: []
      }
    },
    created() {
      this.init()
    },
    methods: {
      init() {
        const dictionaryCache = this.$store.getters.dictionaryInfo
        const temp = dictionaryCache[this.enum].options
        this.checkOptions = []
        this.selValue = []
        for(let i = 0; i < this.value.length; i++){
          let enumValue = this.changeType(dictionaryCache[this.enum], this.value[i])
          this.selValue.push(enumValue)
        }
        for (let val of temp) {
          let enumValue = this.changeType(dictionaryCache[this.enum], val.value)

          if (this.ignore.includes(enumValue)) {
            continue;
          }

          this.checkOptions.push({
            label: val.label,
            value: enumValue,
          });
        }
      },
      change(model) {
        this.$emit('change', model);
        this.$parent.$emit('el.form.change')
      },
    }
  };
</script>
