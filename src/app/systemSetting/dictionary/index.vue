<template>
  <div class="container dictionary-container">
    <div class="main-wrapper">
      <div class="btns-wrapper">
        <div class="search-wrapper">
          <el-input
            placeholder="关键词搜索"
            v-model="form.label"
            style="height: 28px;"
            clearable
          >
          </el-input>
          <span class="el-icon" @click="keywordsSearch">
            <i class="el-icon-search"></i>
          </span>
        </div>
        <hite-button type="primary" @click="addDictionarys">新增</hite-button>
        <hite-button type="primary" @click="batchDelDictionary">删除</hite-button>
      </div>
      <div class="main-content">
        <el-table
          max-height="650"
          :data="tableData"
          @selection-change="handleSelectionChange"
          :header-cell-style="headerrowClass"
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
          <el-table-column
            prop="name"
            label="字典标识"
            min-width="15%"
            label-class-name="label-column"
            sortable
          >
          </el-table-column>
          <el-table-column
            prop="label"
            label="字典名称"
            min-width="15%"
            class-name="blue-column"
            label-class-name="label-column"
            sortable
          >
            <template slot-scope="scope">
              <a @click="goDetail(scope.row.name)">{{ scope.row.label }}</a>
            </template>
          </el-table-column>
          <el-table-column
            prop="dataType"
            label="数据类型"
            min-width="15%"
            label-class-name="label-column"
            sortable
          >
          </el-table-column>
          <el-table-column
            prop="description"
            label="描述"
            min-width="15%"
            label-class-name="label-column"
          >
          </el-table-column>
          <el-table-column
            prop="flag"
            label="标记"
            min-width="15%"
            label-class-name="label-column"
            sortable
          >
          <!-- 可能常数字典页面不应该用hite-enum -->
          <template slot-scope="scope">
            <hite-enum :value="scope.row.flag" :enum="'system_flag'"></hite-enum>
          </template>
        </el-table-column>
          <el-table-column
            prop="updatedTime"
            label="更新时间"
            min-width="15%"
            label-class-name="label-column"
            sortable
          >
          <template v-slot="scope">
            {{ new Date(scope.row.updatedTime).format('yyyy-MM-dd hh:mm:ss') }}
          </template>
          </el-table-column>
          <el-table-column
            label="操作"
            min-width="5%"
            label-class-name="label-column"
          >
            <template slot-scope="scope">
              <el-tooltip content="编辑" placement="top">
                <a @click="dictionaryEdit(scope.row.name)">
                  <svg-icon
                    icon-class="account-edit"
                    style="width: 16px; height: 16px"
                    class-name="account-edit"
                  />
                </a>
              </el-tooltip>
              <el-tooltip content="删除" placement="top">
                <el-button
                  @click="delDictionary(scope.row)"
                  type="text"           
                >
                  <svg-icon
                    v-if="scope.row.flag == '0'"
                    icon-class="account-deltrans"
                    style="width: 16px; height: 16px"
                    class-name="account-deltrans"
                  />
                  <svg-icon
                    v-else
                    icon-class="account-del"
                    style="width: 16px; height: 16px"
                    class-name="account-del"
                  />
                </el-button>
              </el-tooltip>
            </template>
          </el-table-column>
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

<style lang="scss">
  .dictionary-container {
    .btns-wrapper {
      padding-bottom: 12px;
      display: flex;
      .search-wrapper {
        display: flex;
        align-items: center;
        .el-icon {
          border: 1px solid #495778;
          padding: 5px;
          margin: 0 5px;
        }
      }
    }
    
    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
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
    
    .link-shaixuan {
        display: inline;
        float: right;
        width: 69px;
        height: 22px;
        line-height: 22px;
    }
    
    .link-font-shaixuan {
        display: inline;
        color: #B0B6C8;
        font-size: 14px;
        font-family: PingFang SC-Regular, PingFang SC;
        font-weight: 400; 
    }
    
  }
</style>