<template>
  <div class="container person-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <org-tree
          :nodeClick="getOrgPersons"
          :nodeId="nodeId"
          trigger-click-on-load
          ref="orgTree"
        />
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table :immediate="false" ref="table" v-model="tableConfig" :config="config" :page="page" @load="getPersonList">
            <template #headers>
              <hite-button permission="sso:user:add" @click="addPerson">新增</hite-button>
              <hite-button permission="sso:user:del" @click="batchDelPerson">删除</hite-button>
              <upload-excel
                v-permission="['sso:user:add']"
                key="import"
                class="import-btn"
                :onSuccess="importSuccess"
                btnText="导入"
              >
                <hite-button :loading="importBtnLoading">导入</hite-button>
              </upload-excel>
              <hite-button
                key="export"
                permission="sso:user:add"
                class="export-btn"
                @click="exportResource"
                :loading="exportResourceLoading"
              >导出</hite-button
              >
            </template>
            <template v-slot:row="data">
              <template v-if="data.column.name =='departmentId'">
                <hite-tooltip effect="dark" placement="top">
                  <hite-org-nav slot="content" :orgId="data.row.departmentId"></hite-org-nav>
                  <hite-org-nav :orgId="data.row.departmentId"></hite-org-nav>
                </hite-tooltip>
              </template>
            </template>
          </hite-main-table>
          <import-dialog
            v-if="importDialogConfig.visible"
            :visible="importDialogConfig.visible"
            :tableConfig="importDialogConfig.tableConfig"
            :list="importDialogConfig.list"
            @close="closeImportDialog"
          ></import-dialog>
        </div>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" topics="user_change" @beep="freshOrgTree"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .person-container {
    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
    }

  }
</style>
