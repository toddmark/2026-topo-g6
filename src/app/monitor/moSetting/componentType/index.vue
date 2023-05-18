<template>
  <div class="container componentType-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryComponentTypeList">
          <template #headers>     
            <hite-button type="primary" permission="monitor:componentType:add" @click="addComponentType">新增</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .componentType-container {
    
  }
</style>