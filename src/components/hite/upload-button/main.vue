<template>
  <div class="hite-upload-button">
    <hite-button key="upload" v-bind="buttonProps" @click="handleClick">{{
      text
    }}</hite-button>
    <input
      v-bind="uploadProps"
      type="file"
      ref="fileInput"
      style="display: none"
      @change="handleFileChange"
    />
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped></style>
