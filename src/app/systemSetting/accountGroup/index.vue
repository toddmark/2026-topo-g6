<template>
  <div class="container account-container">
  <div class ="main-wrapper">

    <div class="handle-box">
      <hite-button class="button-before" @click="accountGroupAdd()">
        <span class="fonts-add"> 新增 </span>
      </hite-button>
      <hite-button class="button-before" @click="accountGroupDelAll()">
        <span class="fonts-add" > 删除 </span>
      </hite-button>

      <el-link class="link-shaixuan" :underline="false">
        <span class="link-font-shaixuan"> 高级筛选></span>
      </el-link>
    </div>

    <div class="handle-box">

      <hite-input
        placeholder="关键词搜索"
        v-model="search"
        style="width: 200px;"
        @keyup.enter.native="handleQuery"
      >
      </hite-input> 

      <hite-button class="button-before" @click="handleQuery">
        <span class="fonts-add"> 搜索 </span>
      </hite-button>
      <hite-button class="button-before">
        <span class="fonts-add" @click="resetQuery()"> 重置 </span>
      </hite-button>
    </div>

    <!-- 修改表头样式:header-cell-style -->
    <div class="main-content">
      <el-table
        ref = "multipleTable"
        max-height="550"
        :data="tableDataAccountGroup"
        @selection-change="handleSelectionChange"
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
          prop="groupName"
          label="账户组名称"
          min-width="25%"
          class-name="blue-column"
          label-class-name="label-column"
        >
        <template slot-scope="scope">
          <a @click="accountGroupInfo(scope.row)">{{ scope.row.groupName }}</a>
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
        <!-- <el-table-column
          prop="accountId.length"
          label="所属账户数"
          min-width="20%"
          class-name="white-column"
          label-class-name="label-column"
        >
        </el-table-column> -->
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
          <!-- <template slot-scope="scope">相当于一个插槽 -->
          <template slot-scope="scope">
            <hite-tooltip content="编辑" placement="top">
            <a @click="accountGroupEdit(scope.row)">
              <svg-icon
                icon-class="account-edit"
                style="width: 16px; height: 16px"
                class-name="account-edit"
              />
            </a>
          </hite-tooltip>
            <hite-tooltip content="删除" placement="top">
            <hite-button
              @click="accountGroupDel(scope.row)"
              type="text"
              :disabled="changeDisabled(scope.$index, scope.row)"
            >
              <svg-icon
                :icon-class="accountDelType(scope.row)"
                style="width: 16px; height: 16px"
                :class-name="accountDelType(scope.row)"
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
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="pageSizes"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totalCount"
        popper-class="select_bottom"
      >
      </el-pagination>
    </div>

  </div>
  </div>
</template>
  
<script src="./index.js">
</script>

<style lang="scss" >
//@import "@/styles/person.scss";
@import "@/app/systemSetting/account/account.scss";
</style>