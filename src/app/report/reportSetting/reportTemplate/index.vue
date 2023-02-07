<template>
  <div class="container reportTemplate-container">
    <div class="main-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="addReportTemplate">新增</hite-button>
        <hite-button type="primary" @click="batchDelReportTemplate">删除</hite-button>
        <!-- <hite-button type="primary" @click="importReportTemplate">导入</hite-button> -->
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
            label="模板名称"
            width="183"
            min-width="50"
            class-name="blue-column"
            label-class-name="label-column"
          >
            <template slot-scope="scope">
              <a @click="reportTemplateDetail(scope.row.id)">{{ scope.row.name }}</a>
            </template>
          </el-table-column>
          <el-table-column
            prop="version"
            label="模板版本"
            width="183"
            min-width="50"
            label-class-name="label-column"
          >
          </el-table-column>
          <el-table-column
            prop="source"
            label="模板来源"
            width="183"
            min-width="50"
            label-class-name="label-column"
          >
            <template slot-scope="scope">
              <hite-enum :value="scope.row.source" enum="report_temp_source" ></hite-enum>
            </template>
          </el-table-column>
          <el-table-column
            prop="description"
            label="描述"
            width="262"
            min-width="70"
            label-class-name="label-column"
          >
          </el-table-column>
          <el-table-column
            prop="flag"
            label="标记"
            width="183"
            min-width="50"
            label-class-name="label-column"
          >
            <template slot-scope="scope">
              <hite-enum :value="scope.row.flag" :enum="'system_flag'" ></hite-enum>
            </template>
          </el-table-column>
          <el-table-column
            prop="updatedTime"
            label="更新时间"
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
              <hite-tooltip content="预览" placement="top">
                <a @click="reportTemplatePreview(scope.row.id)">
                  <svg-icon
                    icon-class="preview"
                    style="width: 16px; height: 16px"
                    class-name="preview"
                  />
                </a>
              </hite-tooltip>
              <!-- <hite-tooltip content="导出" placement="top">
                <a @click="exportReportTemplate(scope.row.id)">
                  <svg-icon
                    icon-class="account-edit"
                    style="width: 16px; height: 16px"
                    class-name="account-edit"
                  />
                </a>
              </hite-tooltip> -->
              <hite-tooltip content="编辑" placement="top">
                <a @click="reportTemplateEdit(scope.row.id)">
                  <svg-icon
                    icon-class="account-edit"
                    style="width: 16px; height: 16px"
                    class-name="account-edit"
                  />
                </a>
              </hite-tooltip>
              <hite-tooltip content="删除" placement="top">
                <hite-button
                  @click="delReportTemplate(scope.row)"
                  type="text"           
                >
                  <svg-icon
                    v-if="scope.row.dicType == '1'"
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
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="80%" height="80%" append-to-body>
      <div class="dialog-wrapper">
        <div class="echarts-container">
          <grid-layout
            :layout.sync="layout"
            :col-num="colNum"
            :row-height="rowHeight"
            :vertical-compact="false"
            :use-css-transforms="true"
            :is-draggable="false"
            :is-resizable="false"
            :margin="[0, 0]"
            >
            <grid-item v-for="(item, index) in layout"
              :x="item.x"
              :y="item.y"
              :w="item.w"
              :h="item.h"
              :i="item.i"
              :key="item.i">
              <span v-if="elements[index].type=='text'">{{ elements[index].data? elements[index].data: " " }}</span>
              <pie-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='pieChart'"/>
              <bar-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='barChart'"/>
              <line-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='lineChart'"/>
              <div v-if="elements[index].type=='table'" class="table-wrapper">
                <el-table
                  :data="[]"
                  :header-cell-style="headerrowClass"
                  ref="accountTable"
                  style="height: 100%"
                  border
                >
                  <el-table-column
                    v-for="(item, index) in elements[index].propLabel"
                    :key="index"
                    :prop="item.prop"
                    :label="item.label"
                    label-class-name="label-column"
                  >
                  </el-table-column>
                </el-table>
              </div>
            </grid-item>
          </grid-layout>
        </div>
        <div class="handle-box">
          <hite-button class="button-before" @click="dialogPreviewVisible=false">
            <span class="fonts-add"> 关闭 </span>
          </hite-button>
        </div>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .reportTemplate-container {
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
<style lang="scss" scoped>
.dialog-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
  .echarts-container {
    background: #fff;
    width: 100%;
    border: 1px solid #1890ff;
    position: relative;
  }
  .table-wrapper {
    height: 100%;
    overflow: auto;
  }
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