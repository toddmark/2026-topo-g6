<template>
  <div class="container reportRule-container">
    <div class="main-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="addReportRule">新增</hite-button>
        <hite-button type="primary" @click="batchDelReportRule">删除</hite-button>
      </div>
      <div class="main-content">
        <el-table
          max-height="650"
          :data="tableData"
          @selection-change="handleSelectionChange"
          :header-cell-style="headerrowClass"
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
            prop="name"
            label="规则名称"
            width="183"
            min-width="50"
            class-name="blue-column"
            label-class-name="label-column"
          >
            <template slot-scope="scope">
              <a @click="reportRuleDetail(scope.row.id)">{{ scope.row.name }}</a>
            </template>
          </el-table-column>
          <el-table-column
            prop="enable"
            label="管理状态"
            min-width="50"
            label-class-name="label-column"
          >
            <template v-slot="scope">
              <hite-enum :value="scope.row.enable" :enum="'report_rule_status'" ></hite-enum>
            </template>
          </el-table-column>
          <el-table-column
          prop="category"
          label="报表类型"
          width="262"
          min-width="70"
          label-class-name="label-column"
          >
            <template v-slot="scope">
              <hite-enum :value="scope.row.category" :enum="'report_category'" ></hite-enum>
            </template>
          </el-table-column>
          <el-table-column
            prop="mode"
            label="执行方式"
            min-width="50"
            label-class-name="label-column"
          >
            <template v-slot="scope">
              <hite-enum :value="scope.row.mode" enum="report_exec_mode" ></hite-enum>
            </template>
          </el-table-column>
          <el-table-column
            prop="nextTime"
            label="下次执行时间"
            width="183"
            min-width="50"
            label-class-name="label-column"
          >
          </el-table-column>
          <el-table-column
            prop="lastTime"
            label="最近执行时间"
            width="183"
            min-width="50"
            label-class-name="label-column"
          >
          </el-table-column>
          <el-table-column
            prop="status"
            label="最近执行状态"
            min-width="50"
            label-class-name="label-column"
          >
            <template v-slot="scope">
              <hite-enum :value="scope.row.status" enum="report_exec_status" ></hite-enum>
            </template>
          </el-table-column>
          <el-table-column
            prop="updatedBy"
            label="执行人"
            width="183"
            min-width="50"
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
              <hite-tooltip content="报表生成" placement="top">
                <hite-button 
                  @click="execReportRule(scope.row.id)"
                  type="text"
                  >
                  <svg-icon
                    icon-class="account-edit"
                    style="width: 16px; height: 16px"
                    class-name="account-edit"
                  />
                </hite-button>
              </hite-tooltip>
              <hite-tooltip :content="scope.row.enable == 1? '停用': '启用'" placement="top">
                <hite-button
                  @click="enDisableReportRule(scope.row)"
                  type="text"           
                >
                  <svg-icon
                    v-if="scope.row.enable == '1'"
                    icon-class="stop"
                    style="width: 16px; height: 16px"
                    class-name="stop"
                  />
                  <svg-icon
                    v-else
                    icon-class="start"
                    style="width: 16px; height: 16px"
                    class-name="start"
                  />
                </hite-button>
              </hite-tooltip>
              <hite-tooltip content="编辑" placement="top">
                <hite-button 
                  @click="reportRuleEdit(scope.row.id)"
                  :disabled="scope.row.enable == 0"
                  type="text"
                  >
                  <svg-icon
                    icon-class="account-edit"
                    style="width: 16px; height: 16px"
                    class-name="account-edit"
                  />
                </hite-button>
              </hite-tooltip>
              <hite-tooltip content="删除" placement="top">
                <hite-button
                  @click="delReportRule(scope.row)"
                  type="text"           
                >
                  <svg-icon
                    v-if="scope.row.enable == '1'"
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
          :current-page="pageNum"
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
  .reportRule-container {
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