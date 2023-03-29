<template>
    <div class="container form-container">
      <div class="main-wrapper">
        <div class="main-content">
          <hite-main-table
            ref="table"
            v-model="tableConfig"
            :page="page"
            @load="loadPage"
          >
            <template #headers>
              <hite-button
                type="primary"
                @click="goAdd"
                >新增</hite-button
              >
              <hite-button
                type="primary"
                @click="batchDel"
                >删除</hite-button
              >
            </template>
          </hite-main-table>
        </div>
      </div>
    </div>
  </template>
  
  <script src="./index.js"></script>
  
  <style lang="scss">
  .form-container {
  }
  </style>