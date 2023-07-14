<template>
  <div class="container person-container">
    <left-right-template :leftWidth="260" height="100%" containerBackGroundColor="#2C303B">
      <div class="leftsideBody" slot="leftside">
        <org-tree 
          :nodeClick="getOrgPersons"
          :nodeId="nodeId"
          ref="orgTree"
        />
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :config="config" :page="page" @load="getPersonList">
            <template #headers>
              <hite-permission-button type="primary" permission="sso:user:add" @click="addPerson">新增</hite-permission-button>
              <hite-permission-button type="primary" permission="sso:user:del" @click="batchDelPerson">删除</hite-permission-button>
              <!-- <hite-button type="primary" @click="importPerson">导入</hite-button>
              <hite-button type="primary" @click="exportPerson">导出</hite-button> -->
            </template>
            <template v-slot:row="data">
              <hite-org-nav
                v-if="data.column.name =='departmentId'"
                :orgId="data.row.departmentId"  
                >
              </hite-org-nav>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper v-show="false" type="websocket" topics="department_change"
      @beep="freshOrgTree"></hite-beeper>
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