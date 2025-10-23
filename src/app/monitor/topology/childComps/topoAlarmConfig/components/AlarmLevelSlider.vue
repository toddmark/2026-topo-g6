<template>
  <el-slider
    ref="alarmLevelSlider"
    class="alarmLevelStyle"
    :format-tooltip="formatTooltip"
    v-model="alarmLevelSlider"
    :step="1"
    :min="1"
    :max="alarmLevelMax"
    @input="alarmLevelChange"
    :show-tooltip="showAlarmSliderTip"
  >
  </el-slider>
</template>

<script>
export default {
  name: "AlarmLevelSlider",
  props: {
    value: {
      type: [Number, String],
      default: 0,
    },
    alarmLevelMax: {
      type: Number,
      default: 5,
    },
  },
  data() {
    return {
      alarmLevelRadio: 0,
      alarmLevelSlider: 1,
      showAlarmSliderTip: true,
    };
  },
  watch: {
    value: {
      handler(newVal) {
        if (Number(newVal) === 0) {
          this.alarmLevelRadio = 0;
          this.alarmLevelSlider = 1;
        } else {
          this.alarmLevelRadio = 1;
          this.alarmLevelSlider = newVal;
        }
      },
      immediate: true,
    },
  },
  mounted() {
    this.rePaintSlider();
  },
  methods: {
    formatTooltip(val) {
      // 这里需要父组件传递告警级别描述信息
      this.$emit("format-tooltip", val);
      // 默认返回级别数字
      return val;
    },

    alarmLevelChange(val) {
      if (this.alarmLevelRadio === 0) {
        this.$emit("input", 0);
        this.$emit("change", 0);
      } else {
        this.$emit("input", val);
        this.$emit("change", val);
      }

      if (val === 1) {
        this.alarmLevelSlider = 1;
      }

      if (val === this.alarmLevelMax + 1) {
        this.alarmLevelSlider = this.alarmLevelMax;
        this.showAlarmSliderTip = false;
      } else {
        this.showAlarmSliderTip = true;
      }

      this.updateSliderMasker(val);
      this.$emit('change', val);
    },

    updateSliderMasker(val) {
      this.$nextTick(() => {
        if (!this.$refs.alarmLevelSlider) {
          return;
        }

        const sliderContainer = this.$refs.alarmLevelSlider.$el;
        const rangeMasker = sliderContainer.querySelector(
          ".custom-slider-masker"
        );
        const singleSpanWidth = (100 / (this.alarmLevelMax - 1)).toFixed(2);

        if (rangeMasker) {
          const width = (val - 1) * singleSpanWidth + "%";
          rangeMasker.style.width = width;
        }
      });
    },

    rePaintSlider() {
      this.$emit("repaint-slider");

      this.$nextTick(() => {
        if (!this.$refs.alarmLevelSlider) {
          return;
        }

        const sliderContainer = this.$refs.alarmLevelSlider.$el;
        const sliderBar = sliderContainer.querySelector(".el-slider__runway");

        if (!sliderBar) return;

        const isExist = sliderContainer.querySelector(".custom-range");
        const singleSpanWidth = (100 / (this.alarmLevelMax - 1)).toFixed(2);

        if (!isExist) {
          const customRange = document.createElement("div");
          customRange.className = "custom-range";
          const fragment = document.createDocumentFragment();

          // 创建级别色块
          for (let i = 1; i <= this.alarmLevelMax; i++) {
            const span = document.createElement("span");
            span.className = `level-${i}`;
            if (i === this.alarmLevelMax) {
              span.className += " last";
            }
            span.style.background = this.__getAlarmLevelColorValue(i);
            // 这里需要从父组件获取颜色配置
            span.style.width = `${singleSpanWidth}%`;
            fragment.appendChild(span);
          }

          const rangeMasker = document.createElement("div");
          rangeMasker.className = "custom-slider-masker";
          const temp = (this.alarmLevelSlider - 1) * singleSpanWidth + "%";
          rangeMasker.style.width = temp;
          fragment.appendChild(rangeMasker);

          customRange.appendChild(fragment);
          sliderBar.appendChild(customRange);
        }
      });
    },
  },
};
</script>

<style lang="scss">
.alarmLevelStyle {
  display: inline-block;
  width: 240px;
  .el-slider__runway {
    margin: 0;
  }
  .el-slider__bar {
    background-color: transparent;
  }

  .custom-range {
    position: absolute;
    width: 100%;
    height: 6px;
    top: -8px;

    span:last-child {
      width: 50px;
      height: 50px;
      display: block;
    }

    span {
      position: relative;
      display: inline-block;
      width: 25%;
      height: 8px;

      &.last {
        position: absolute;
        top: 5px;
      }

      &:after {
        content: "";
        display: block;
        width: 8px;
        height: 8px;
        background-color: #eee;
        position: absolute;
        top: 0px;
        right: -3px;
        border-radius: 50%;
        z-index: 1;
      }
    }

    .hint {
      border-top-left-radius: 50%;
      border-bottom-left-radius: 50%;
      // background-color: #44b2ff;
    }

    // .general {
    //   background-color: #f2eb40;
    // }
    // .lurgency {
    //   background-color: #f88240;
    // }
    // .senior {
    //   background-color: #ac2de9;
    // }
    // .urgency {
    //   background-color: #f84040;
    // }

    .custom-slider-masker {
      position: absolute;
      left: 0;
      top: 4px;
      width: 25%;
      background: #e5e7ec;
      height: 10px;
      border-radius: 4px;
    }
  }
}
</style>
