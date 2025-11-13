<template>
  <div class="tag">
    {{ value2Label[data.ipBinding] }}
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.tag {
  display: inline-block;
  padding: 0 6px;
  border-radius: 2px;
  background: #f0f5ff;
  border: 1px solid #adc6ff;
  color: #425de2;
  font-size: 14px;
  line-height: 22px;
}
</style>
