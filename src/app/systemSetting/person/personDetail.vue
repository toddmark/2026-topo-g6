<template>
  <div class="container personDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="goEdit">编辑</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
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
                  <el-col :span="12" class="avater-col">
                    <el-row>
                      <hite-form-item label="头像">
                        <div class="avater">
                          <div class="avater-img">
                            <!-- <img :src="form.avatar"  style=" height: 90%; width: 90%;"> -->
                            <svg-icon icon-class="user" style=" height: 90%; width: 90%;"></svg-icon>
                          </div>
                          <div class="avater-sex">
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
                      <!-- <hite-input :value="departFormat" readonly="readonly">
                      </hite-input> -->
                      <hite-org-nav :orgId="form.departmentId"></hite-org-nav>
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

<script src="./personDetail.js">

</script>

<style lang="scss" scoped>
  .personDetail-container {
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