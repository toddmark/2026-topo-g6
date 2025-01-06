<template>
  <trap-translate-base :form="form" :readonly-list="readonlyList" ref="base">
    <hite-button @click="goBack">返回</hite-button>
    <hite-button v-permission="['monitor:trapTranslate:add']" @click="save">保存</hite-button>
  </trap-translate-base>
</template>

<script src="./add.js">
</script>
