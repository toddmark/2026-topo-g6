<template>
  <div class="container personEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-button type="primary" @click="personAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <el-row>
                      <hite-form-item label="姓名" prop="name">
                        <hite-input v-model="form.name"></hite-input>
                      </hite-form-item>
                    </el-row>
                    <el-row>
                      <hite-form-item label="账户" prop="accountName">
                        <hite-mul-clear-input :items="accountItems" paramKey="accountId" paramLabel="accountName" @closeItem="closeAccount">
                          <svg-icon
                            icon-class="select"
                            style="width: 16px; height: 16px"
                            class-name="icon-search"
                            @click="dialogAccountVisible=true"
                          />
                        </hite-mul-clear-input>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                  <el-col :span="12" class="avater-col">
                    <el-row>
                      <hite-form-item label="头像">
                        <div class="avater">
                          <div class="avater-img">
                            <!-- <img :src="form.avatar"  style=" height: 90%; width: 90%;"/> -->
                            <svg-icon icon-class="user" style=" height: 90%; width: 90%;"></svg-icon>
                          </div>
                          <div class="avater-sex" @click="form.gender = form.gender === '1'?'2':'1'">
                            <i :class="form.gender === '1'? 'el-icon-male': 'el-icon-female'"></i>
                          </div>
                        </div>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="部门" prop="departmentId">
                      <hite-org-input v-model="form.departmentId">
                        <svg-icon
                          icon-class="select"
                          slot="append"
                          style="width: 16px; height: 16px"
                          class-name="icon-search"
                          @click="openDepartmentDialog"
                        />
                      </hite-org-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="身份证号" prop="idCard">
                      <hite-input v-model="form.idCard" maxlength="18"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="通讯地址" prop="address">
                      <hite-input v-model="form.address"></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="户籍地址" prop="residence">
                      <hite-input v-model="form.residence"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>  
    </section>

    <hite-dialog title="账户表" :visible.sync="dialogAccountVisible" width="90%" height="80%" append-to-body>
      <div class="dialog-wrapper">
        <div class="account-table">
          <hite-main-table
            ref="table"
            v-model="tableConfig"
            :page="page"
            @load="loadPage"
          >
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
        </div>
        <div class="handle-box">
          <hite-button class="button-before" @click="confirmAccount">
            <span class="fonts-add"> 提交 </span>
          </hite-button>
        </div>
      </div>
    </hite-dialog>
    <hite-dialog title="部门" :visible.sync="dialogDepartmentVisible" width="40%" height="80%" append-to-body>
      <div class="dialog-wrapper">
        <org-tree 
          :nodeClick="getOrgS"
        />
        <div class="handle-box">
          <hite-button class="button-before" @click="confirmDepartment">
            <span class="fonts-add"> 提交 </span>
          </hite-button>
        </div>
      </div>
    </hite-dialog>
</div>

</template>

<script src="./personEdit.js">

</script>

<style lang="scss" scoped>
  .personEdit-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
    .main-collapse-wrapper {
      .main-content {
        .avater-col {
        // position: relative;
        }
        .avater {
          display: flex;
          align-items: center;
        }
        .avater-img {
          width: 75px;
          height: 75px;
          border: 1px solid rgb(201, 178, 178);
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .avater-sex {
          margin-left: 10px;
          width: 16px;
          height: 16px;
          font-size: 14px;
          line-height: 16px;
          // background-color: rgb(236, 232, 232);
          border: 1px solid rgb(201, 178, 178);
          align-self: flex-end;
        }
        .query-icon {
          padding-left: 9px;
          padding-right: 9px;
          width: 32px;
        }
      }
    }
  }

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .account-table {
      margin-left: 24px;
      margin-right: 24px;
      flex: 1;
      overflow: auto;
  }
  
  .table_first {
      color: #1890FF;
  }
  
  //按钮部分
  .button-before {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #147BF4;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
      border: 1px solid #1890FF;
  }
  
  
  .button-before:focus {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .button-before:hover {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .fonts-add {
      width: 24px;
      height: 18px;
      font-size: 12px;
      font-family: PingFang SC-Regular, PingFang SC;
      font-weight: 400;
      color: #FFFFFF;
      line-height: 18px;
  }

</style>