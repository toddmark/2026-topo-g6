<template>
    <div class="container account-container">
      <div class="main-collapse-wrapper">
      <div class="handle-box">
        <hite-button class="button-before" @click="accountBack()">
          <span class="fonts-add"> 返回 </span>
        </hite-button>
        <hite-button class="button-before" style="width:68px">
          <span class="fonts-add"> 上一条 </span>
        </hite-button>
        <hite-button class="button-before" style="width:68px">
          <span class="fonts-add"> 下一条 </span>
        </hite-button>
        <hite-button class="button-before" @click="accountEdit()">
          <span class="fonts-add"> 编辑 </span>
        </hite-button>
        <hite-button class="button-before" @click="accountAdd()">
          <span class="fonts-add"> 新增 </span>
        </hite-button>
      </div>
  
      <div class="main-content">
        <hite-collapse v-model="activeName1">
          <hite-collapse-item title="基本信息" name="1">
            <main class="content">
            <hite-form ref="form" :model="form" label-width="100px" >
              <!-- 每行24分栏 -->
              <el-row>
                <el-col :span="12">
                  <hite-form-item label="账户" prop="name">
                    <hite-input v-model="form.account" placeholder="" :disabled="true"/>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="标记">
                    <hite-select v-model="form.flag" :enum="'system_flag'" :disabled="true"></hite-select>
                  </hite-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <hite-form-item label="手机号" prop="mobile">
                    <hite-input
                      v-model="form.mobile"
                      placeholder=""
                      maxlength="11"
                      name="mobile" 
                      type="text"
                      :disabled="true"
                    />
                    <!-- oninput="value=value.replace(/[^\d]/g,'')"
                      clearable  -->
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="状态" prop="status">
                    <hite-input v-model="form.status" placeholder="" :disabled="true"/>
                  </hite-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <hite-form-item label="人员">
                    <hite-input
                      v-model="form.AssociatedPersonnel"
                      :disabled="true"
                    />
                    </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="微信">
                    <span >dfshkd13</span>
                   </hite-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <hite-form-item label="邮箱" prop="email">
                    <hite-input v-model="form.email" placeholder="" :disabled="true"/>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="钉钉">
                    <span>2313489623</span>
                  </hite-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24">
                  <hite-form-item label="描述" prop="description">
                    <hite-input
                      autosize
                      placeholder="请输入
                      "
                      v-model="form.description"                             
                      maxlength="255"
                      :disabled="true"                     
                    />
                  </hite-form-item>
                </el-col>
              </el-row>
            </hite-form>
          </main>
          </hite-collapse-item>
          <hite-collapse-item title="角色信息" name="2">
            <main class="content">
  
            <div class="account-table">
              <el-table
                ref="multipleTableSelected"
                max-height="450"
                :data="
                  tableDataRoleSelected.slice(
                    (currentPageSelected - 1) * pageSizeSelected,
                    currentPageSelected * pageSizeSelected
                  )
                "
                @selection-change="handleSelectionChangeSelected"
                :border="true"
                :default-sort ="{prop:'updatedTime',order:'descending'}"
              >

                <el-table-column
                  prop="role"
                  label="角色"
                  min-width="25%"
                  class-name="blue-column"
                  label-class-name="label-column"
                >
                <template slot-scope="scope">
                <a @click="roleInfo(scope.row)">{{ scope.row.role }}</a>
              </template>
                </el-table-column>
                <el-table-column
                  prop="description"
                  label="描述"
                  min-width="25%"
                  class-name="white-column"
                  label-class-name="label-column"
                >
                </el-table-column>
                <el-table-column
                  prop="flag"
                  label="标记"
                  sortable
                  min-width="10%"
                  class-name="white-column"
                  label-class-name="label-column"
                >
                <template slot-scope="scope">
                <hite-enum :value="scope.row.flag" :enum="'system_flag'"></hite-enum>
              </template>
                </el-table-column>
                <el-table-column
                  prop="updatedTime"
                  label="更新时间"
                  min-width="25%"
                  class-name="white-column"
                  label-class-name="label-column"
                  sortable
                >
                </el-table-column>             
                
                <template slot="empty">
                  <svg-icon
                        icon-class="noData"
                        style="margin:0%;height:100%;width:100%;padding-top:14px"
                        class-name="noData"
                  />               
                  <span class="fonts-add">暂无数据</span>
                </template>
              </el-table>
            </div>
  
            <div class="pagination">
              <el-pagination
              @size-change="handleSizeChangeSelected"
                @current-change="handleCurrentChangeSelected"
                :current-page="currentPageSelected"
                :page-sizes="pageSizesSelected"
                :page-size="pageSizeSelected"
                layout="total, sizes, prev, pager, next, jumper"
                :total="totalCountSelected"
                popper-class="select_bottom"
              >
              </el-pagination>
            </div>
            </main>
          </hite-collapse-item>
        </hite-collapse>   
      </div>
    </div>
  

  
  </div>
  
  </template>
  
  <script src="./accountInfo.js">
  
  </script>
  
  <style lang="scss">
  @import "@/app/systemSetting/account/account.scss";
  </style>