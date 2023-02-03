<template>
  <div class="container reportItems-container">
    <left-right-template :leftWidth="284" height="100%" containerBackGroundColor="#14161A">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键词搜索"
            v-model="filterText"
            style="flex: 1; height: 32px;"
          >
            <i slot="suffix" class="el-input__icon el-icon-search"></i>
          </hite-input>
        </div>
        <div class="tree-wrapper">
          <hite-tree
            class="filter-tree"
            :data="rulesData"
            :props="defaultProps"
            :highlight-current="true"
            node-key="id"
            default-expand-all
            :filter-node-method="filterNode"
            @node-click="nodeClick"
            ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="btns-wrapper">
          <hite-button type="primary" @click="batchDelReportItems">删除</hite-button>
        </div>
        <div class="right-flexible-wrapper">
          <el-table
            max-height="650"
            :data="tableData"
            @selection-change="handleSelectionChange"
            :row-key="getRowKeys"
            :border="true"
          >
            <!-- 宽1632px -->
            <el-table-column 
              key="1" 
              type="selection" 
              width="57" 
              min-width="26" 
              :reserve-selection="true"
              align="center"
            >
            </el-table-column>
            <el-table-column
              prop="reportRuleName"
              label="报表规则"
              width="183"
              min-width="50"
              class-name="white-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="reportName"
              label="报表名称"
              width="183"
              min-width="50"
              class-name="blue-column"
              label-class-name="label-column"
            >
              <template slot-scope="scope">
                <a @click="reportItemsDetail(scope.row.id)">{{ scope.row.reportName }}</a>
              </template>
            </el-table-column>
            <el-table-column
              prop="createdTime"
              label="开始时间"
              width="183"
              min-width="50"
              class-name="white-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="endTime"
              label="结束时间"
              width="183"
              min-width="50"
              class-name="white-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="duration"
              label="总耗时(秒)"
              min-width="50"
              class-name="white-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="status"
              label="执行状态"
              min-width="50"
              label-class-name="label-column"
            >
              <template v-slot="scope">
                {{ scope.row.status == '1'? '进行中': '完成' }}
              </template>
            </el-table-column>
            <el-table-column
              prop="mode"
              label="执行方式"
              min-width="50"
              label-class-name="label-column"
            >
              <template v-slot="scope">
                {{ scope.row.mode == '1'? '人工': '定时' }}
              </template>
            </el-table-column>
            <el-table-column
              prop="updatedBy"
              label="执行人"
              min-width="50"
              class-name="white-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              label="操作"
              width="149"
              min-width="115"
              label-class-name="label-column"
            >
              <template slot-scope="scope">
                <hite-tooltip content="查看" placement="top">
                  <a @click="reportItemsDetail(scope.row.id)">
                    <svg-icon
                      icon-class="account-edit"
                      style="width: 16px; height: 16px"
                      class-name="account-edit"
                    />
                  </a>
                </hite-tooltip>
                <hite-tooltip content="删除" placement="top">
                  <hite-button
                    @click="delReportItems(scope.row.id)"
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
    </left-right-template>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .reportItems-container {
    .btns-wrapper {
      padding-bottom: 12px;
    }
    .scrollbar-wrapper {
      overflow-x: hidden;
    }

    .search-wrapper {
      display: flex;
      align-items: center;
      .el-icon {
        font-size: 16px;
        padding: 5px;
        margin-left: 5px;
      }
    }
    .tree-wrapper {
      flex: 1;
      overflow: auto;
      .filter-tree {
        background-color: transparent;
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