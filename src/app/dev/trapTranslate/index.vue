<template>
  <div class="container trap-translate-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="query">
          <template #headers>
            <hite-button key="add" v-permission="['monitor:trapTranslate:add']" @click="add">新增</hite-button>
            <hite-button key="delete" v-permission="['monitor:trapTranslate:del']" @click="batchDel">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.trap-translate-container {

}
</style>
