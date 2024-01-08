<template>
  <div class="hite-color-picker-container">
    <div
      :style="`background-color:${colors};`"
      slot="reference"
      class="color-eye readonly"
      v-if="readonly"
    ></div>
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
      <hite-input class="hite-color-picker-input" v-model="colors" />
      <div
        :style="`background-color:${colors};`"
        slot="reference"
        class="color-eye"
      ></div>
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
      default: false
    }
  },

  data() {
    return {
      colors: tinycolor(this.value).toHexString(),
    };
  },

  watch: {
    value(newVal) {
      this.colors = tinycolor(newVal).toHexString()
    },
    colors(newVal) {
      this.$emit("change", newVal);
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
  .color-eye {
    cursor: pointer;
    width: 18px;
    height: 18px;
    background: #fff;
    border-radius: 4px;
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
