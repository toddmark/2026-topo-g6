<template>
  <div class="security-control-rule container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          :immediate="false"
          @load="loadPage"
        >
          <template #headers>
            <hite-button @click="goAdd">新增</hite-button>
            <hite-button @click="batchDel">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <CopyDialog
      v-model="copyDialogData.visible"
      :data="copyDialogData.data"
      @success="refresh"
      @close="closeCopyDialog"
    ></CopyDialog>
  </div>
</template>

<script src="./index.js"></script>
