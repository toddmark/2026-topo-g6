<template>
  <div class="hite-color-picker-container">
    <div class="font-color-outer-wrapper" v-if="readonly">
      <div
        :style="`background-color:${colors};`"
        class="color-eye readonly"
      ></div>
    </div>
    <el-popover
      placement="bottom"
      :visible-arrow="false"
      trigger="click"
      popper-class="hite-color-picker-popper"
      v-else
    >
      <Swatches
        class="hite-color-picker"
        :value="colors"
        @input="changeColor"
      />
      <hite-input
        class="hite-color-picker-input"
        v-model="inputRGB"
        maxLength="6"
      >
      </hite-input>
      <div class="font-color-outer-wrapper" slot="reference">
        <div :style="`background-color:${colors};`" class="color-eye"></div>
      </div>
    </el-popover>
  </div>
</template>

<script>
import { Swatches } from "vue-color";
import tinycolor from "tinycolor2";
export default {
  name: "HiteColorPicker",
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
      type: String,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
  },

  data() {
    return {
      colors: tinycolor(this.value).toHexString(),
      inputRGB: this.value.replace("#", ""),
    };
  },

  watch: {
    value(newVal) {
      console.log("🚀 ~ value ~ newVal:", newVal)
      this.colors = tinycolor(newVal).toHexString();
      // http://192.168.7.24:8585/browse/NMS2-4039?filter=10306
      this.inputRGB = newVal.replace("#", "").toUpperCase();
    },
    colors(newVal) {
      this.inputRGB = newVal.replace("#", "").toUpperCase();
    },
    inputRGB(newVal) {
      if (newVal.length === 6) {
        const result = tinycolor(newVal).toHexString();
        this.$emit("change", result);
      }
    },
  },

  components: {
    Swatches,
  },

  mounted() {},

  methods: {
    changeColor(val) {
      this.colors = val.hex;
    },
  },
};
</script>

<style lang="scss">
.hite-color-picker-container {
  width: 20px;
  height: 20px;
  .font-color-outer-wrapper {
    width: 20px;
    height: 20px;
    background: var(--font-color-outer-wrapper-bg);
    border-radius: 2px 2px 2px 2px;
    opacity: 1;
    border: 1px solid var(--font-color-outer-wrapper-border);
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .color-eye {
    cursor: pointer;
    width: 14px;
    height: 14px;
    background: #fff;
    border-radius: 1px 1px 1px 1px;
    border: 1px solid #8e8e8e;
    &.readonly {
      cursor: default;
    }
  }
}
.hite-color-picker-popper {
  .hite-color-picker-input {
    position: absolute;
    bottom: 18px;
    right: 14px;
    width: 94px;
  }
  .hite-color-picker.vc-swatches {
    height: auto;
    overflow: hidden;
    background-color: var(--basic-bg-color);
    .vc-swatches-color-it {
      &:hover {
        transform: scale(1.1);
        transition: all 0.2s;
      }
    }
  }
}
</style>
