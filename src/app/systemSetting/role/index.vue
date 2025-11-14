<template>
  <div class="container role-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button key="add" permission="sso:role:add" @click="roleAdd">新增</hite-button>
            <hite-button key="del" permission="sso:role:del" @click="roleDelAll">删除</hite-button>
            <!-- <upload-excel
              v-permission="['sso:role:add']"
              key="import"
              class="import-btn"
              :onSuccess="importSuccess"
              btnText="导入"
            >
              <hite-button :loading="importBtnLoading">导入</hite-button>
            </upload-excel>
            <hite-button
              key="export"
              permission="sso:role:add"
              class="export-btn"
              @click="exportResource"
              :loading="exportResourceLoading"
            >导出</hite-button
            > -->
          </template>

          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'type'"
            >
              <span>
                {{{
                    custom: '自定义',
                    ipRange: '网段限定',
                    resource: '资源限定'
                  }[data.row.type]
                }}
              </span>
            </span>
          </template>
        </hite-main-table>

        <import-dialog
          v-if="importDialogConfig.visible"
          :visible="importDialogConfig.visible"
          :tableConfig="importDialogConfig.tableConfig"
          :list="importDialogConfig.list"
          @close="closeImportDialog"
        ></import-dialog>

        <!-- 添加的资源选择器对话框 -->
        <hite-dialog
          title="资源选择"
          :visible.sync="resourceDialogVisible"
          width="1000px"
          top="10vh"
          @close="closeResourceDialog"
        >
          <div style="padding: 10px;">
            <resource-picker
              v-if="resourceDialogVisible"
              ref="resourcePicker"
              :read-only="false"
              @update:page="handleResourcePageUpdate"
              :resourceIds="resourceIds"
            />
          </div>
          <div slot="footer" class="dialog-footer">
            <hite-button @click="closeResourceDialog">取消</hite-button>
            <hite-button type="primary" @click="confirmResourceSelection">确定</hite-button>
          </div>
        </hite-dialog>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.role-container {
}
</style>
