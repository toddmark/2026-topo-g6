<template>
  <rule-base :form="rule" :readonly-list="readonlyList" ref="base">
    <hite-button type="primary" @click="goBack">返回</hite-button>
    <hite-button type="primary" permission="health:rule:edit" @click="editRule" v-if="rule.status === '1' && rule.flag === '1'">编辑</hite-button>
  </rule-base>
</template>

<script src="./ruleView.js">
</script>
