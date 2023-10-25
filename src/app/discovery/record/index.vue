<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button type="primary" @click="deletes">删除</hite-button>
          </template>
          <template v-slot:row="scope"><span v-if="scope.column.name == 'interval'">{{ __formatDuration(scope.row.startTime, scope.row.endTime) }}</span>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>