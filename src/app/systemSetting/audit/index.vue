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
          </hite-main-table>
        </div>
      </div>
    </div>
  </template>
  
  <script src="./index.js"></script>
  
  <style lang="scss">
  </style>