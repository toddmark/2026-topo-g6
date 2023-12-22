<template>
  <div class="container person-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <kb-knowledge-tree 
          :nodeClick="getOrgPersons"
          :nodeId="categoryId"
          ref="orgTree"
        />
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :config="config" :page="page" @load="getPersonList" v-if="showContent">
            <template #headers>
              <el-button v-if="selectedData.parentId !== 0" type="primary" key="add" @click="addPerson">新增</el-button>
              <el-button type="primary" key="delete" @click="batchDelPerson">删除</el-button>
              <!-- <hite-button type="primary" @click="importPerson">导入</hite-button>
              <hite-button type="primary" @click="exportPerson">导出</hite-button> -->
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" topics="department_change" @beep="freshkbKnowledgeTree"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .person-container {
    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
    }
       
    ::v-deep {
      .btn-group {
        margin: 0;
        & > div {
          margin-bottom: 10px;
        }
      }
    }
  }
</style>