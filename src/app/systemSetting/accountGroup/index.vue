<template>
  <div class="container account-container">
    <hite-main-table
      ref="table"
      v-model="tableConfig"
      :page="page"
      @load="loadPage"
    >
      <template #headers>
        <hite-button type="primary" @click="accountGroupAdd">新增</hite-button>
        <hite-button type="primary" @click="accountGroupDelAll"
          >删除</hite-button
        >
      </template>
    </hite-main-table>
  </div>
</template>
  
<script src="./index.js">
</script>

<style lang="scss" >
//@import "@/styles/person.scss";
@import "@/app/systemSetting/account/account.scss";
</style>