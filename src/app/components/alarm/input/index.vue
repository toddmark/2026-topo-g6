<template>
  <el-radio-group v-if="!multiple" v-model="localValue" :disabled="disabled" class="level-radios" @input="input"
                  @change="change">
    <el-radio v-for="option in levelEnumOptions" :key="option.id" :label="option.value">
      <span :class="__getAlarmLevelColor(option.value)">{{ option.label }}</span>
    </el-radio>
  </el-radio-group>
  <hite-checkbox-group v-else v-model="localValue" :disabled="disabled" class="level-radios" @input="input"
                       @change="change">
    <hite-checkbox v-for="option in levelEnumOptions" :key="option.id" :label="option.value"><span
      :class="__getAlarmLevelColor(option.value)">{{ option.label }}</span></hite-checkbox>
  </hite-checkbox-group>
</template>

<script>

export default {
  name: "alarm-input",
  model: {
    prop: 'value',
    event: 'change'
  },
  props: {
    value: {
      type: Number | Array,
      require: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    multiple: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      levelEnumOptions: this.$store.getters.dictionaryInfo['monitor_detector_level'].options.map(option => {
          return {
            id: option.id,
            label: option.label,
            value: parseInt(option.value)
          }
        }
      ).sort((a, b) => b.value - a.value),
      localValue: this.value
    }
  },
  watch: {
    value(val) {
      this.localValue = val;
    },
  },
  methods: {
    input(val) {
      this.$emit('input', val);
    },
    change(val) {
      this.$emit('change', val);
    }
  }
};
</script>

<style lang="scss" scoped>
.level-radios {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  padding-right: 20px;

  ::v-deep {
    .el-radio {
      margin-right: 0;
    }

    .el-checkbox {
      margin-right: 0;

      &:last-of-type {
        margin-right: 0;
      }
    }
  }
}
</style>
