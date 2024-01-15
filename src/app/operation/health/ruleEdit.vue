<template>
  <rule-base :form="rule" :readonly-list="readonlyList" ref="base">
    <hite-button type="primary" @click="goBack">返回</hite-button>
    <hite-button type="primary" permission="health:rule:edit" @click="saveRule" :disabled="!unsave">保存</hite-button>
    <hite-button type="primary" permission="health:rule:add" @click="addRule">新增</hite-button>
  </rule-base>
</template>

<script src="./ruleEdit.js">
</script>
