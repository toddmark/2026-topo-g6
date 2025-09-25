<template>
  <div class="container logRule-container">
    <left-right-template :leftWidth="170" height="100%" :noresize="true">
      <div class="leftsideBody" slot="leftside">
        <div class="left-flexible-wrapper">
          <ul class="hite-ul">
            <li :class="['usual-li', {active: ('trap' === currType)}]" key="trap" data-did="trap" @click="ruleTypeChange('trap')">Trap告警规则</li>
            <li :class="['usual-li', {active: ('syslog' === currType)}]" key="syslog" data-did="syslog" @click="ruleTypeChange('syslog')">Syslog告警规则</li>
          </ul>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <trap-setting v-if="'trap' === currType"></trap-setting>
        <syslog-setting v-else-if="'syslog' === currType"></syslog-setting>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
  .logRule-container {
    .rightsideBody {
      padding: 0;
    }
  }
</style>
