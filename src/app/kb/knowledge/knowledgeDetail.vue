<template>
  <div class="container knowledgeDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-permission-button type="primary" permission="sso:user:edit" @click="goEdit">编辑</hite-permission-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <el-row>
                      <hite-form-item label="姓名" prop="name">
                        <hite-input v-model="form.name" readonly="readonly"></hite-input>
                      </hite-form-item>
                    </el-row>
                    <el-row>
                      <hite-form-item label="账户" prop="accountName">
                        <hite-input v-model="form.accountName" readonly="readonly"></hite-input>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                  <el-col :span="12">
                    <el-row>
                      <hite-form-item label="头像">
                        <div class="avater">
                          <div class="avater-img">
                            <img :src="'ops/api/v1/icon/download/' + form.avatar" v-if="form.avatar" style="height: 100%; width: 100%; border-radius: 8px;" />
                            <img src="@/icons/img/avatar.png" v-else alt="默认头像" style="height: 100%; width: 100%; border-radius: 8px;" />
                          </div>
                          <div class="avater-sex">
                            <div class="sex-div" :style="form.gender == '1'? 'background: #147BF4': 'color:'+ $$theme == 'dark'? '#FFFFFF': '#d9d9d9'">
                              <i class="iconfont" style="width: 12px; height: 12px;">&#xe689;</i>
                            </div>
                            <div class="sex-div" :style="form.gender == '2'? 'background: #EC5959': 'color:'+ $$theme == 'dark'? '#FFFFFF': '#d9d9d9'">
                              <i class="iconfont" style="width: 12px; height: 12px;">&#xe688;</i>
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
                      <hite-org-input v-model="form.departmentId" readonly="readonly">
                      </hite-org-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="身份证号" prop="idCard">
                      <hite-input v-model="form.idCard" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="通讯地址" prop="address">
                      <hite-input v-model="form.address" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="户籍地址" prop="residence">
                      <hite-input v-model="form.residence" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>  
    </section>
</div>

</template>

<script src="./knowledgeDetail.js">

</script>

<style lang="scss" scoped>
  .knowledgeDetail-container {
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
          width: 80px;
          height: 80px;
          border: 1px solid #495778;
          border-radius: 8px;
          background: #222631;
          display: flex;
          justify-content: center;
          align-items: center;
          position: relative;
        }
        .avater-sex {
          margin-left: 10px;
          border: 1px solid var(--basic-border-color);
          align-self: flex-end;
          border-radius: 2px 2px 2px 2px;
          padding: 2px;
          line-height: 20px;
          // cursor: pointer;
          display: flex;
          .sex-div {
            width: 20px; 
            height: 20px; 
            vertical-align: middle;
            text-align: center;
            border-radius: 2px 2px 2px 2px;
          }
        }
      }
    }
  }

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

</style>