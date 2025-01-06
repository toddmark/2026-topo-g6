<template>
  <trap-translate-base :form="form" :readonly-list="readonlyList" ref="base">
    <hite-button @click="goBack">返回</hite-button>
    <hite-button v-permission="['monitor:trapTranslate:edit']" @click="save" :disabled="!unsave">保存</hite-button>
    <hite-button v-permission="['monitor:trapTranslate:add']" @click="add">新增</hite-button>
  </trap-translate-base>
</template>

<script src="./edit.js">
</script>
