<template>
  <div class="container reportItemsDetail-container">
    <section class="main-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <template v-if="ifShowDownloadBtn">
          <hite-button permission="report:record:download"  @click="download('WORD')" v-if="reportType.includes('WORD')">下载Word</hite-button>
          <hite-button permission="report:record:download"  @click="download('PDF')" v-if="reportType.includes('PDF')">下载PDF</hite-button>
          <hite-button permission="report:record:download"  @click="download('EXCEL')" v-if="reportType.includes('EXCEL')">下载Excel</hite-button>
        </template>
      </div>
      <section class="main-content">
        <div class="echarts-wrapper">
          <div class="echarts-container" id="echarts-container">
            <template v-for="(item, index) in layout">
              <div v-if="elements[index].type=='text'" :key="item.i" :style="'text-align: '+ (elements[index].textAlignment? elements[index].textAlignment.toLowerCase(): 'left') 
                +'; position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px; border:'
                + (elements[index].border? ('1px solid ' + ($$theme == 'dark'? '#495778': '#D9D9D9')): '0 none')+'; background-color:'
                + (elements[index].backcolor?elements[index].backcolor:'transparent')+'; padding:'
                + (elements[index].border? '0 6px': '0')" >
                <div class="text-content" :style="'height:'+elements[index].height+'px; line-height:'+elements[index].height+'px; color:'+(elements[index].backcolor?'#262626':($$theme=='dark'?'#FFFFFF':'#262626'))+';font-size:' + (elements[index].fontSize? elements[index].fontSize + 3 : 14) + 'px; font-weight: ' + (elements[index].isBold? 700 : 400) + '; text-align: ' + (elements[index].textAlignment? elements[index].textAlignment.toLowerCase(): 'left') ">
                  {{ elements[index].dataSource? elements[index].dataSource: " " }}
                </div>
              </div>
              <pie-chart :data="elements[index]" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='pieChart'" :key="item.i +'p'"  :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
              <bar-chart :data="elements[index]" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='barChart'" :key="item.i +'b'"  :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
              <line-chart :data="elements[index]" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='lineChart'" :key="item.i +'l'" :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
              <div v-if="elements[index].type=='table'" class="wd-table-wrapper static-table-container" :key="item.i +'t'" :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'">
                <div class="table-wrapper">
                  <el-table v-fit-col-width 
                    class="report-table static-table-wrapper" 
                    :data="elements[index].dataSource" 
                    :max-height="elements[index].tableConfig && elements[index].tableConfig.tableHeight && elements[index].tableConfig.tableHeight > 0 ? elements[index].tableConfig.tableHeight : undefined"
                    :stripe="$$theme == 'light' ? true : false" border
                    header-row-class-name="headerRowClassName"
                    row-class-name="rowClassName"
                    cell-class-name="cellClassName"
                    fit>
                    <template v-if="elements[index].tableConfig && elements[index].tableConfig.columns && elements[index].tableConfig.columns.length > 0">
                      <el-table-column
                        :prop="col.name"
                        :label="col.label"
                        show-overflow-tooltip
                        min-width="100"
                        v-for="col in elements[index].tableConfig.columns"
                        :key="col.name"
                        >
                        <template slot="header">
                          <hite-tooltip effect="dark" type="table-header" :content="col.label" :disabled="col.label == null || col.label == ''" placement="top-start">
                            <span class="table-header-title">{{ col.label }}</span>
                          </hite-tooltip>
                        </template>
                        <template slot-scope="scope">
                          <span>{{ scope.row[col.name] }}</span>
                        </template>
                      </el-table-column>
                    </template>
                  </el-table>
                </div>
              </div>
            </template>
          </div>
        </div>
      </section>
    </section>
  </div>
</template>

<script src="./reportItemsDetail.js">

</script>

<style lang="scss" scoped>
  .reportItemsDetail-container {
    .text-content {
      display: inline-block;
      white-space: nowrap;
      // color: var(--basic-font-color);
    }
    .main-content {
      padding-bottom: 20px;
    }
    .echarts-wrapper {
      background: var(--dashboard-chart-bg);;
      padding: 10px 40px 0;
      height: 100%;
      overflow: auto;
    }
    .echarts-container {
      width: 100%;
      height: 100%;
      position: relative;
    }
    .wd-table-wrapper {
      height: 100%;
      overflow: auto;
      &.static-table-container {
        height: auto;
        .static-table-wrapper {
          height: auto;
          border-color: var(--static-table-wrapper-border-color);
          .headerRowClassName .cell .table-header-title {
              white-space: nowrap;
          }
        }
      }
      .report-table {
        ::v-deep .cell {
          display: inline-block;
          vertical-align: middle;
          white-space: nowrap;
          overflow: hidden;
          width: auto !important;
          max-width: 100%;
        }
      }
    }
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    .dialog-content {
      padding: 20px 20px;
      .fileType-label {
        color: var(--basic-font-color);
      }
      .download-radio-group {
        margin-left: 8px;
        ::v-deep .el-radio__label {
          color: var(--basic-font-color);
        }
      }
    }
  }

</style>
