<template>
  <div class="alarm-input-wrapper">
    <el-radio-group v-if="!multiple" v-model="localValue" :disabled="disabled" v-hite-remove-aria class="level-radios" @input="input"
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
  </div>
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
.alarm-input-wrapper {
  width: 100%;
  .level-radios {
    display: flex;
    align-items: center;
    justify-content: space-between;
    // padding-right: 20px;

    ::v-deep {
      .el-radio {
        flex: 1;
        margin-right: 16px;
        display: flex;
        align-items: center;
        &:last-of-type {
          margin-right: 0;
        }
        .el-radio__input {
          display: flex;
          align-items: center;
        }
        .el-radio__label {
          flex: 1;
        }
      }

      .el-checkbox {
        flex: 1;
        margin-right: 4px;
        &:last-of-type {
          margin-right: 0;
        }
      }
    }
  }
}
</style>
