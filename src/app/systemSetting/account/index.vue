<template>
  <div class="container account-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button type="primary" @click="accountAdd">新增</hite-button>
            <hite-button type="primary" @click="accountDelAll"
              >删除</hite-button
            >
            <hite-button type="primary">导入</hite-button>
            <hite-button type="primary">导出</hite-button>
          </template>
          <!-- type:"enum",enum: "account_status" -->
          <template slot-scope="scope" slot="row">
            <div
              :class="changeStatusColor(scope.row.status)"
              style="display: flex; justify-content: left; align-items: center"
            >
              <i
                class="dotClass"
                v-show="scope.row.status == '0'"
                style="
                  background-color: #59e443;
                  width: 10px;
                  height: 10px;
                  border-radius: 50%;
                  margin-right: 5px;
                "
              ></i>
              <i
                class="dotClass"
                v-show="scope.row.status == '1'"
                style="
                  background-color: #e46043;
                  width: 10px;
                  height: 10px;
                  border-radius: 50%;
                  margin-right: 5px;
                "
              ></i>
              <hite-enum
                :value="scope.row.status"
                :enum="'account_status'"
              ></hite-enum>
            </div>
          </template>
        </hite-main-table>

        <hite-dialog
          destroy-on-close
          title="重置密码"
          :visible.sync="dialogVisible"
          @close="dialogVisible = false"
          width="30%"
          height="40%"
        >
          <div class="passwordAlert">
            ！格式要求：字母(不区分大小)+数字+特殊字符组合的6-20位密码
          </div>
          <hite-form
            ref="form1"
            :model="form1"
            label-width="100px"
            :rules="rules"
            style="padding-top: 20px"
          >
            <hite-form-item label="原密码" prop="oldPassWord">
              <hite-input
                v-model="form1.oldPassWord"
                :type="showPwd ? 'text' : 'password'"
                placeholder="请输入原密码"
              >
                <svg-icon
                  :icon-class="showPwd ? 'eye-see' : 'eye-hidden'"
                  slot="append"
                  style="width: 16px; height: 16px"
                  :class-name="showPwd ? 'eye-see' : 'eye-hidden'"
                  @click="showPwd = !showPwd"
                />
              </hite-input>
            </hite-form-item>
            <hite-form-item label="新密码" prop="newPassWord">
              <hite-input
                v-model="form1.newPassWord"
                :type="showPwd1 ? 'text' : 'password'"
                placeholder="请输入原密码"
              >
                <svg-icon
                  :icon-class="showPwd1 ? 'eye-see' : 'eye-hidden'"
                  slot="append"
                  style="width: 16px; height: 16px"
                  :class-name="showPwd1 ? 'eye-see' : 'eye-hidden'"
                  @click="showPwd1 = !showPwd1"
                />
              </hite-input>
            </hite-form-item>
            <hite-form-item label="确认密码" prop="confirmPassWord">
              <hite-input
                v-model="form1.confirmPassWord"
                :type="showPwd2 ? 'text' : 'password'"
                placeholder="请输入原密码"
              >
                <svg-icon
                  :icon-class="showPwd2 ? 'eye-see' : 'eye-hidden'"
                  slot="append"
                  style="width: 16px; height: 16px"
                  :class-name="showPwd2 ? 'eye-see' : 'eye-hidden'"
                  @click="showPwd2 = !showPwd2"
                />
              </hite-input>
            </hite-form-item>
          </hite-form>
          <div style="text-align: right; margin: 0">
            <!-- <div slot="footer" class="dialog-footer"> -->
            <hite-button @click="dialogVisible = false">取消</hite-button>
            <hite-button type="primary" @click="editPassword">确定</hite-button>
          </div>
        </hite-dialog>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.account-container {
  .el-table .el-table__body td .cell:empty::after,
  .el-table .el-table__body td .cell > span:empty::after,
  .el-table .el-table__body td .cell .approval:empty::after,
  .el-table .el-table__body td .cell div:empty::after,
  .el-table .el-table__body td .cell .line-limit-length:empty::after {
    content: "--";
  }

  .btns-wrapper {
    margin-bottom: 12px;
  }
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }
  .passwordAlert {
    position: relative;
    //width: 528px;
    height: 44px;
    background: rgba(20, 123, 244, 0.3);
    border-radius: 2px 2px 2px 2px;
    opacity: 1;

    font-size: 13px;
    font-weight: 400;
    color: #39adff;
    line-height: 48px;
    text-align: center;
  }
}
</style>