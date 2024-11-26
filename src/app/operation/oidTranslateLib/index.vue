<template>
  <div class="container oidTranslateLib-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getOidTranslateLibList">
          <template #headers>
            <hite-button @click="addOidTranslateLib">新增</hite-button>
            <hite-button @click="batchDelOidTranslateLib">删除</hite-button>
          </template>
          <template v-slot:row="scope">
            <span v-if="scope.column.name == 'mibName'">{{ scope.row.mibName != null && scope.row.mibName !== ''? scope.row.mibName: '自定义' }}</span>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>