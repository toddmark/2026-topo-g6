<template>
  <div class="dot-text" :class="{ 'has-dot': showDot }"><slot></slot></div>
</template>

<script>
export default {
  props: {
    showDot: {
      type: Boolean,
      default: true,
    },
  },
};
</script>

<style lang="scss" scoped>
.dot-text {
  display: inline-block;
  font-size: 16px;
  font-family: Arial, sans-serif;
}

.dot-text.has-dot > *:first-child::after {
  content: "";
  display: inline-block;
  width: 1ch; /* 使用 ch 单位确保与文本对齐 */
  animation: dot-animation 3s steps(3) infinite;
}

@keyframes dot-animation {
  0% {
    content: ".";
  }
  33% {
    content: "..";
  }
  66% {
    content: "...";
  }
}
</style>
