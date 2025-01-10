<template>
  <trap-translate-base :form="form" :readonly-list="readonlyList" ref="base">
    <hite-button @click="goBack">返回</hite-button>
    <hite-button v-permission="['monitor:trapTranslate:edit']" @click="edit" v-if="form.flag === '1'">编辑</hite-button>
  </trap-translate-base>
</template>

<script src="./view.js">
</script>
