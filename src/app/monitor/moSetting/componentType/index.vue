<template>
  <div class="container componentType-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryComponentTypeList">
          <template #headers>
            <hite-button key="add" permission="resource:componentType:add" @click="addComponentType">新增</hite-button>
            <hite-button key="delete" permission="resource:componentType:del" @click="batchDelComponentType">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-beeper
      type="websocket"
      topics="meta_component"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .componentType-container {

  }
</style>
