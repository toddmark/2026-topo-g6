<template>
<div class="container account-container">

    <!-- 修改表头样式:header-cell-style -->
    <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
    <template #headers>     
        <hite-button type="primary" @click="roleAdd">新增</hite-button>
        <hite-button type="primary" @click="roleDelAll">删除</hite-button>
        <hite-button type="primary" >导入</hite-button>
        <hite-button type="primary" >导出</hite-button>
    </template>
  </hite-main-table>

</div>
</template>
  
<script src="./index.js">
</script>

<style lang="scss">
@import "@/app/systemSetting/account/account.scss";
</style>