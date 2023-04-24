<template>
  <div class="container personEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-permission-button type="primary" permission="sso:user:add" @click="personAdd">新增</hite-permission-button>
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
                        <hite-input v-model="form.name" placeholder="请输入"></hite-input>
                      </hite-form-item>
                    </el-row>
                    <el-row>
                      <hite-form-item label="账户" prop="accountName">
                        <hite-mul-clear-input :items="accountItems" paramKey="accountId" paramLabel="accountName" @closeItem="closeAccount" placeholder="请选择">
                          <div class="append-icon" @click="dialogAccountVisible=true">
                            <svg-icon
                              icon-class="select"
                              style="width: 16px; height: 16px"
                              class-name="icon-search"
                            />
                          </div>
                        </hite-mul-clear-input>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                  <el-col :span="12">
                    <el-row>
                      <hite-form-item label="头像">
                        <div class="avater">
                          <img-sele-upload @finish="upfinish" category="avatar" insetType="avatar" ref="imgupload">
                            <div class="avater-img">
                              <img :src="'ops/api/v1/icon/download/' + form.avatar" v-if="form.avatar" style="height: 100%; width: 100%;" />
                              <img src="@/icons/img/avatar.png" v-else alt="默认头像" style="height: 100%; width: 100%;" />
                              <div class="img-cover">
                                <span>上传头像</span>
                              </div>
                              <div class="img-cover2" @click.stop="deleteImg">
                                <span>删除头像</span>
                              </div>
                            </div>
                          </img-sele-upload>                     
                          <div class="avater-sex">
                            <div class="sex-div" :style="{background: form.gender == '1'? '#147BF4': ''}" @click="form.gender = '1'">
                              <svg-icon icon-class="male"></svg-icon>
                            </div>
                            <div class="sex-div" :style="{background: form.gender == '2'? '#EC5959': ''}" @click="form.gender = '2'">
                              <svg-icon icon-class="female"></svg-icon>
                            </div>
                          </div>
                        </div>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="部门" prop="departmentId">
                      <hite-org-input v-model="form.departmentId" placeholder="请选择">
                        <div class="append-icon" slot="append" @click="openDepartmentDialog">
                          <svg-icon
                            icon-class="select"
                            style="width: 16px; height: 16px"
                            class-name="icon-search"
                          />
                        </div>
                      </hite-org-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="身份证号" prop="idCard">
                      <hite-input v-model="form.idCard" maxlength="18" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="通讯地址" prop="address">
                      <hite-input v-model="form.address" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="户籍地址" prop="residence">
                      <hite-input v-model="form.residence" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>  
    </section>

    <hite-dialog title="账户表" :visible.sync="dialogAccountVisible" width="90%" height="80%" append-to-body destroy-on-close>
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
                  v-show="scope.row.status == '1'"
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
                  v-show="scope.row.status == '2'"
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
                  :enum="'sso_account_status'"
                ></hite-enum>
              </div>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogAccountVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmAccount">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="部门" :visible.sync="dialogDepartmentVisible" width="40%" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <org-tree 
          :nodeClick="getOrgS"
          :nodeId="form.departmentId"
        />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogDepartmentVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmDepartment">确定</hite-button>
      </div>
    </hite-dialog>
</div>

</template>

<script src="./personEdit.js">

</script>

<style lang="scss" scoped>
  .personEdit-container {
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
          border: 1px solid #495778;
          border-radius: 8px;
          background: #222631;
          overflow: hidden;
          display: flex;
          justify-content: center;
          align-items: center;
          position: relative;
          cursor: pointer;
          .img-cover {
            position: absolute;
            height: 50%;
            width: 100%;
            top: 0;
            display: none;
            justify-content: center;
            align-items: center;
            background: rgba(21,21,21,0.8);
            > span {
              color: #FFFFFF;
              font-weight: 400;
            }
          }
          .img-cover2 {
            position: absolute;
            height: 50%;
            width: 100%;
            top: 50%;
            display: none;
            justify-content: center;
            align-items: center;
            background: rgba(21,21,21,0.8);
            > span {
              color: #F84040;
              font-weight: 400;
            }
          }
          &:hover {
            .img-cover {
              display: flex;
            }
            .img-cover2 {
              display: flex;
            }
          }
        }
        .avater-sex {
          margin-left: 10px;
          border: 1px solid #495778;
          align-self: flex-end;
          border-radius: 2px 2px 2px 2px;
          padding: 2px;
          line-height: 20px;
          cursor: pointer;
          display: flex;
          .sex-div {
            width: 20px; 
            height: 20px; 
            vertical-align: middle;
            text-align: center;
            border-radius: 2px 2px 2px 2px;
          }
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
  
  .table_first {
      color: #1890FF;
  }

</style>