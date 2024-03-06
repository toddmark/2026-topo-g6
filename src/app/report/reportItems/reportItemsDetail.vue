<template>
  <div class="container reportItemsDetail-container">
    <section class="main-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button permission="report:record:download"  @click="downloadDialog">下载</hite-button>
      </div>
      <section class="main-content">
        <div class="echarts-wrapper">
          <div class="echarts-container" id="echarts-container">
            <template v-for="(item, index) in layout">
              <div v-if="elements[index].type=='text'" :key="item.i" :style="'text-align: '+ (elements[index].textAlignment? elements[index].textAlignment.toLowerCase(): 'center') 
                +'; position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px; border-top:'
                + (elements[index].borderTop!=null?(elements[index].borderTop + 'px solid' + ($$theme == 'dark'? '#495778': '#D9D9D9')): '0 none')+'; border-right:'
                + (elements[index].borderRight!=null?(elements[index].borderRight + 'px solid' + ($$theme == 'dark'? '#495778': '#D9D9D9')): '0 none')+'; border-bottom:'
                + (elements[index].borderBottom!=null?(elements[index].borderBottom + 'px solid' + ($$theme == 'dark'? '#495778': '#D9D9D9')): '0 none')+'; border-left:'
                + (elements[index].borderLeft!=null?(elements[index].borderLeft + 'px solid' + ($$theme == 'dark'? '#495778': '#D9D9D9')): '0 none')+'; background-color:'
                + (elements[index].backgroundColor?elements[index].backgroundColor:'transparent')">
                <div class="text-content" :style="'width:'+elements[index].width+'px; height:'+elements[index].height+'px; line-height:'+elements[index].height+'px; font-size:' + (elements[index].fontSize? elements[index].fontSize : 14) + 'px; font-weight: ' + (elements[index].isBold? 700 : 400) + '; text-align: ' + (elements[index].textAlignment === 'Left'? 'left': elements[index].textAlignment === 'Right'? 'right': 'center') ">
                  {{ elements[index].dataSource? elements[index].dataSource: " " }}
                </div>
              </div>
              <pie-chart :data="elements[index]" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='pieChart'" :key="item.i +'p'"  :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
              <bar-chart :data="elements[index]" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='barChart'" :key="item.i +'b'"  :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
              <line-chart :data="elements[index]" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='lineChart'" :key="item.i +'l'" :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
              <div v-if="elements[index].type=='table'" class="wd-table-wrapper" :key="item.i +'t'" :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'">
                <hite-static-table ref="accountTable" v-model="elements[index].dataSource" :config="elements[index].tableConfig">
                </hite-static-table>
              </div>
            </template>
          </div>
        </div>
      </section>
    </section>

    <hite-dialog title="下载" :visible.sync="dialogDownloadVisible" width="40%" height="80%" :append-to-body="false" @close="closeDownloadDialog">
      <div class="dialog-wrapper">
        <div class="dialog-content">
          <label for="fileType" class="fileType-label">文件类型</label>
          <hite-radio-group v-model="type" id="fileType" class="download-radio-group">
            <hite-radio label="HTML">HTML</hite-radio>
            <hite-radio label="WORD" v-if="reportType.includes('WORD')">WORD</hite-radio>
            <hite-radio label="EXCEL" v-if="reportType.includes('EXCEL')">EXCEL</hite-radio>
            <hite-radio label="PDF" v-if="reportType.includes('PDF')">PDF</hite-radio>
          </hite-radio-group>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDownloadDialog">取消</hite-button>
        <hite-button @click="download">下载</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./reportItemsDetail.js">

</script>

<style lang="scss" scoped>
  .reportItemsDetail-container {
    .text-content {
      display: inline-block;
      white-space: nowrap;
      color: var(--basic-font-color);
    }
    .main-content {
      padding-bottom: 25px;
    }
    .echarts-wrapper {
      background: var(--dashboard-chart-bg);;
      padding: 20px 40px;
      height: 100%;
      overflow: auto;
    }
    .echarts-container {
      width: 100%;
      position: relative;
    }
    .wd-table-wrapper {
      height: 100%;
      overflow: auto;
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
