<template>
  <div class="tag">
    {{ value2Label[data.ipAccess] }}
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.tag {
  display: inline-block;
  padding: 0 6px;
  border-radius: 2px;
  background: rgba(230, 255, 251, 0.2);
  border: 1px solid #87e8de;
  color: #08979c;
  font-size: 14px;
  line-height: 22px;
}
</style>
