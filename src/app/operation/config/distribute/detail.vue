<template>
  <compare :id="$route.params.id">
    <template slot="prev-btns">
      <hite-button key="back" @click="goback">返回</hite-button>
    </template>
  </compare>
</template>
<script src="./detail.js"></script>
<style lang="scss" scoped></style>
