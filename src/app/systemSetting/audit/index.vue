<template>
  <div class="container audit-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button @click="openSessionReportDialog">会话统计</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <SessionReportDialog
      v-if="sessionReportDialogCfg.visible"
      :visible="sessionReportDialogCfg.visible"
      @close="closeSessionReportDialog"
    />
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss"></style>
