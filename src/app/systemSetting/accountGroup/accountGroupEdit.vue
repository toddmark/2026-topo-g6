<template>
  <div class="container account-container">
    <div class="main-collapse-wrapper">
    <div class="handle-box">
      <hite-button class="button-before" @click="accountGroupBack()">
        <span class="fonts-add"> 返回 </span>
      </hite-button>
      <hite-button class="button-before"  style="width:68px">
        <span class="fonts-add"> 上一条 </span>
      </hite-button>
      <hite-button class="button-before"  style="width:68px">
        <span class="fonts-add"> 下一条 </span>
      </hite-button>
      <hite-button class="button-before" @click="saveAccountGroup()">
        <span class="fonts-add"> 保存 </span>
      </hite-button>
      <hite-button class="button-before" @click="accountGroupAdd()">
        <span class="fonts-add"> 新增 </span>
      </hite-button>
    </div>

    <div class="main-content">
    <!-- 这里是账户组的新增的表单 -->
      <hite-collapse v-model="activeName1">
        <hite-collapse-item title="基本信息" name="1">
          <main class="content">
          <hite-form ref="form" :model="form" label-width="100px" :rules="rules">
            <el-row>
              <el-col :span="12">
                <hite-form-item label="账户组名称" prop="name">
                  <hite-input v-model="form.accountGroup" placeholder="" />
                </hite-form-item>
              </el-col>
              <el-col :span="12">
                <hite-form-item label="标记">
                  <hite-select v-model="form.flag" :enum="'system_flag'" :disabled="true"></hite-select>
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
                    type="textarea"               
                    maxlength="255"
                    
                  />
                </hite-form-item>
              </el-col>
            </el-row>
          </hite-form>
          </main>
        </hite-collapse-item>
        <hite-collapse-item title="账户信息" name="2">
          <main class="content">
          <div class="handle-box">
            <hite-button class="button-before" @click="dialogTableVisible = true">
              <span class="fonts-add"> 选择 </span>
            </hite-button>
            <!-- chooseRoleAll -->
            <hite-button class="button-before" @click="accountDelAll()">
              <span class="fonts-add" > 删除 </span>
            </hite-button>
          </div>

          <div class="account-table">
            <el-table
              ref="multipleTableSelected"
              max-height="450"
              :data="
                tableDataAccountSelected.slice(
                  (currentPageSelected - 1) * pageSizeSelected,
                  currentPageSelected * pageSizeSelected
                )
              "
              @selection-change="handleSelectionChangeSelected"
              :row-key="getRowKeys"
              :border="true"
              :default-sort ="{prop:'updatedTime',order:'descending'}"
            >
            <el-table-column 
            key="1" 
            type="selection" 
            min-width="5%"  
            :reserve-selection="true" 
            align="center"
          >
        </el-table-column>
        <!-- :class-name="table_accountperson" -->
        <el-table-column
          prop="accountName"
          label="账户"
          min-width="20%"
          class-name="blue-column"
          label-class-name="label-column"
        >
        <template slot-scope="scope">
          <a @click="accountInfo(scope.row)">{{ scope.row.accountName }}</a>
        </template>
        </el-table-column>
        <el-table-column
          prop="mobile"
          label="手机号"
          min-width="20%"
          class-name="white-column"
          label-class-name="label-column"
        >
        </el-table-column>
        <el-table-column
          prop="personnel"
          label="人员"
          min-width="10%"
          class-name="blue-column"
          label-class-name="label-column"
        >
        <template slot-scope="scope" v-if="scope.row.personnel">
          <a @click="personnelInfo(scope.row)">{{ scope.row.personnel }}</a>
        </template>
        </el-table-column>
        
          <el-table-column
            prop="status"
            label="状态"
            sortable
            min-width="10%"
            label-class-name="label-column"
            ><template slot-scope="scope">

          <div :class="changeStatusColor(scope.row.status)" style="display: flex; justify-content: left; align-items: center;">
            <i class="dotClass" v-show="scope.row.status =='正常'" style="background-color: #59E443 ;width:10px;  height:10px;  border-radius: 50%; margin-right: 5px;"></i>
            <i class="dotClass" v-show="scope.row.status =='异常'" style="background-color: #E46043 ;width:10px;  height:10px;  border-radius: 50%; margin-top: 3px; margin-right: 5px;"></i>
            {{ scope.row.status }}
          </div>
            </template>
          </el-table-column>
        <el-table-column
          prop="flag"
          label="标记"
          sortable
          min-width="5%"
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
          min-width="20%"
          class-name="white-column"
          label-class-name="label-column"
          sortable
        >
        </el-table-column>       
        <el-table-column
          label="操作"
          min-width="10%"
          label-class-name="label-column"
        >

          <template slot-scope="scope">
            <hite-tooltip content="删除" placement="top">
            <hite-button
              @click="accountDel(scope.row)"
              type="text"
            >
              <svg-icon
                icon-class="account-del"
                style="width: 16px; height: 16px"
                class-name="account-del"
              />
            </hite-button>
          </hite-tooltip>
          </template>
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
          
          <!-- 这里是role的表单 -->
          <div class="handle-box">
            <hite-button class="button-before" @click="dialogTableVisible2 = true">
              <span class="fonts-add"> 选择 </span>
            </hite-button>
            <!-- chooseRoleAll -->
            <hite-button class="button-before" @click="roleDelAll()">
              <span class="fonts-add" > 删除 </span>
            </hite-button>
          </div>

          <div class="account-table">
            <el-table
              ref="multipleTableSelected2"
              max-height="450"
              :data="
                tableDataRoleSelected.slice(
                  (currentPageSelected2 - 1) * pageSizeSelected2,
                  currentPageSelected2 * pageSizeSelected2
                )
              "
              @selection-change="handleSelectionChangeSelected2"
              :row-key="getRowKeys"
              :border="true"
              :default-sort ="{prop:'updatedTime',order:'descending'}"
            >
            <!-- 宽1632px -->
        <el-table-column 
        key="1" 
        type="selection" 
        min-width="5%"  
        :reserve-selection="true" 
        align="center"
        >
        </el-table-column>
        <!-- :class-name="table_accountperson" -->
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
          min-width="10%"
          sortable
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
        <el-table-column
          label="操作"
          min-width="10%"
          label-class-name="label-column"
        >

          <template slot-scope="scope">
            <hite-tooltip content="删除" placement="top">
            <hite-button
              @click="roleDel(scope.row)"
              type="text"
            >
              <svg-icon
                icon-class="account-del"
                style="width: 16px; height: 16px"
                class-name="account-del"
              />
            </hite-button>
          </hite-tooltip>
          </template>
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
              @size-change="handleSizeChangeSelected2"
              @current-change="handleCurrentChangeSelected2"
              :current-page="currentPageSelected2"
              :page-sizes="pageSizesSelected2"
              :page-size="pageSizeSelected2"
              layout="total, sizes, prev, pager, next, jumper"
              :total="totalCountSelected2"
              popper-class="select_bottom"
            >
            </el-pagination>
          </div>
        </main>
        </hite-collapse-item>
      </hite-collapse>
    </div>

  </div>

    <!-- 显示全部account的表格 -->
<hite-dialog destroy-on-close title="账户表" :visible.sync="dialogTableVisible" @close="dialogTableVisible = false" width =90% height = 80% >
  
  <el-table
    ref="multipleTableAll"
    max-height="450"
    :data="tableDataAccount"
    @selection-change="handleSelectionChangeAll"
    :row-key="getRowKeys"
    :border="true"
    :default-sort ="{prop:'updatedTime',order:'descending'}"
  >
  <el-table-column 
  key="1" 
  type="selection" 
  min-width="5%" 
  :reserve-selection="true" 
  align="center"
  >
        </el-table-column>
        <!-- :class-name="table_accountperson" -->
        <el-table-column
          prop="accountName"
          label="账户"
          min-width="20%"
          class-name="blue-column"
          label-class-name="label-column"
        >
        <template slot-scope="scope">
          <a @click="accountInfo(scope.row)">{{ scope.row.accountName }}</a>
        </template>
        </el-table-column>
        <el-table-column
          prop="mobile"
          label="手机号"
          min-width="20%"
          class-name="white-column"
          label-class-name="label-column"
        >
        </el-table-column>
        <el-table-column
          prop="personnel"
          label="人员"
          min-width="10%"
          class-name="blue-column"
          label-class-name="label-column"
        >
        <template slot-scope="scope" v-if="scope.row.personnel">
          <a @click="personnelInfo(scope.row)">{{ scope.row.personnel }}</a>
        </template>
        </el-table-column>

          <el-table-column
            prop="status"
            label="状态"
            sortable
            min-width="10%"
            label-class-name="label-column"
            ><template slot-scope="scope">

          <div :class="changeStatusColor(scope.row.status)" style="display: flex; justify-content: left; align-items: center;">
            <i class="dotClass" v-show="scope.row.status =='正常'" style="background-color: #59E443 ;width:10px;  height:10px;  border-radius: 50%; margin-right: 5px;"></i>
            <i class="dotClass" v-show="scope.row.status =='异常'" style="background-color: #E46043 ;width:10px;  height:10px;  border-radius: 50%; margin-top: 3px; margin-right: 5px;"></i>
            {{ scope.row.status }}
          </div>
            </template>
          </el-table-column>
        <el-table-column
          prop="flag"
          label="标记"
          sortable
          min-width="15%"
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
          min-width="20%"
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


<div class="pagination">

  <el-pagination
    @size-change="handleSizeChangeAll"
    @current-change="handleCurrentChangeAll"
    :current-page="currentPage"
    :page-sizes="pageSizesAll"
    :page-size="pageSize"
    layout="total, sizes, prev, pager, next, jumper"
    :total="totalCountAll"
    popper-class="select_bottom"
  >
  </el-pagination>
</div>





<div class="handle-box">
<hite-button class="button-before" @click="chooseAccountAll()">
<span class="fonts-add"> 提交 </span>
</hite-button>

<hite-button class="button-before" @click="dialogTableVisible = false">
<span class="fonts-add"> 取消 </span>
</hite-button>

</div>
</hite-dialog>


<hite-dialog destroy-on-close title="角色表" :visible.sync="dialogTableVisible2" @close="dialogTableVisible2 = false" width =90% height = 80% >
  
  <el-table
    ref="multipleTableAll2"
    max-height="450"
    :data="tableDataRole"
    @selection-change="handleSelectionChangeAll2"
    :row-key="getRowKeys"
    :border="true"
    :default-sort ="{prop:'updatedTime',order:'descending'}"
  >
  <el-table-column 
  key="1" 
  type="selection" 
  min-width="5%" 
  :reserve-selection="true" 
  align="center"
  >
        </el-table-column>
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
                min-width="20%"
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


<div class="pagination">

  <el-pagination
    @size-change="handleSizeChangeAll2"
    @current-change="handleCurrentChangeAll2"
    :current-page="currentPage2"
    :page-sizes="pageSizesAll2"
    :page-size="pageSize2"
    layout="total, sizes, prev, pager, next, jumper"
    :total="totalCountAll2"
    popper-class="select_bottom"
  >
  </el-pagination>
</div>

<div class="handle-box">
<hite-button class="button-before" @click="chooseRoleAll()">
<span class="fonts-add"> 提交 </span>
</hite-button>

<hite-button class="button-before" @click="dialogTableVisible2 = false">
<span class="fonts-add"> 取消 </span>
</hite-button>

</div>
</hite-dialog>

  </div>
</template>

<script src="./accountGroupEdit.js">
</script>

<style lang="scss">
@import "@/app/systemSetting/account/account.scss";
</style>