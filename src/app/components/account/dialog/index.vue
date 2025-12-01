<template>
  <hite-dialog
    class="common-dialog account-dialog"
    :visible="visible"
    title="角色"
    width="900px"
    height="80%"
    @close="closeDialog"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <div class="dialog-table">
        <hite-form>
          <hite-form-item>
            <hite-main-table
              ref="table"
              v-model="tableConfig"
              :page="page"
              @load="loadPage"
            >
              <template v-slot:row="scope">
                <span
                  v-if="scope.column.name === 'status'"
                  :class="changeStatusColor(scope.row.status)"
                >
                  <hite-enum
                    :value="scope.row.status"
                    :enum="'sso_account_status'"
                  ></hite-enum>
                </span>
              </template>
            </hite-main-table>
          </hite-form-item>
        </hite-form>
      </div>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="closeDialog">取消</hite-button>
      <hite-button @click="confirmSelect">确定</hite-button>
    </span>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped></style>
