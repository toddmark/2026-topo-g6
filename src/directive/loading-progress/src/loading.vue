<template>
  <transition name="el-loading-fade" @after-leave="handleAfterLeave">
    <div
      v-show="visible"
      class="el-loading-mask hite-progress-loading-mask"
      :style="{ backgroundColor: background || '' }"
      :class="[customClass, { 'is-fullscreen': fullscreen }]"
    >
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
  data() {
    return {
      text: null,
      textDot: true,
      progressAttrs: {},
      background: null,
      fullscreen: true,
      visible: false,
      customClass: "",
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
