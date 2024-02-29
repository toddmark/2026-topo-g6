<template>
  <div class="widescreen-container">
    工业大屏
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
// 默认设计稿的宽度
$designWidth: 1920;
// 默认设计稿的高度
$designHeight: 1080;

// px 转为 vw 的函数
@function vw($px) {
  @return $px / $designWidth * 100vw;
}

// px 转为 vh 的函数
@function vh($px) {
  @return $px / $designHeight * 100vh;
}

@function getFontSize($n) {
  // 110px 字号，换算成vw 值为 1.5，故等比例求值
  @return $n * 1.5/ 110 * 1vw;
}

</style>
