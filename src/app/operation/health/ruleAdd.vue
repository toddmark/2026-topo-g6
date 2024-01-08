<template>
  <rule-base :form="rule" :readonly-list="readonlyList" ref="base">
    <hite-button type="primary" @click="goBack">返回</hite-button>
    <hite-button permission="health:rule:add" type="primary" @click="saveRule">保存</hite-button>
  </rule-base>
</template>

<script src="./ruleAdd.js">
</script>
