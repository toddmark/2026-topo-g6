<template>
  <div class="container person-container">
    <left-right-template :leftWidth="284" height="100%" containerBackGroundColor="#14161A">
      <div class="leftsideBody" slot="leftside">
        <org-tree 
          :nodeClick="getOrgPersons"
          ref="orgTree"
        />
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :config="config" :page="page" @load="getPersonList">
            <template #headers>
              <hite-permission-button type="primary" permission="person:add" actionName="person" @click="addPerson">新增</hite-permission-button>
              <hite-permission-button type="primary" permission="person:del" actionName="person" @click="batchDelPerson">删除</hite-permission-button>
              <!-- <hite-button type="primary" @click="importPerson">导入</hite-button>
              <hite-button type="primary" @click="exportPerson">导出</hite-button> -->
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .person-container {
    .scrollbar-wrapper {
      overflow-x: hidden;
    }
    
    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
    }

    .table_first {
        color: #1890FF;
    }
       
  }
</style>