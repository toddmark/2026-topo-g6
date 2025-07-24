<template>
  <transition name="el-loading-fade" @after-leave="handleAfterLeave">
    <div v-show="visible" class="hite-mini-progress-loading-container">
      <div
        class="el-loading-mask hite-mini-progress-loading-mask"
        :style="maskStl"
        :class="maskCls"
      ></div>
      <div class="el-loading-spinner">
        <div class="progress-container">
          <div class="progress-wrapper">
            <hite-progress v-bind="progressAttrs"></hite-progress>
          </div>
        </div>
        <template v-if="text">
          <DotText :show-dot="textDot">
            <p class="el-loading-text">{{ text }}</p>
          </DotText>
        </template>
      </div>
    </div>
  </transition>
</template>

<script>
import DotText from "@/components/element-admin/DotText/index.vue";

export default {
  components: { DotText },
  computed: {
    maskCls() {
      const { customClass, fullscreen, border } = this;
      return [customClass, { "is-fullscreen": fullscreen, border }];
    },
    maskStl() {
      const { backgorund } = this;
      return { backgorundColor: backgorund };
    },
  },
  data() {
    return {
      text: null,
      textDot: true,
      progressAttrs: {},
      background: null,
      fullscreen: true,
      visible: false,
      customClass: "",
      border: false,
    };
  },

  methods: {
    handleAfterLeave() {
      this.$emit("after-leave");
    },
    setText(text) {
      this.text = text;
    },
    setTextDot(textDot) {
      this.textDot = textDot;
    },
    setProgressAttrs(attrs) {
      this.progressAttrs = attrs;
    },
  },
};
</script>
