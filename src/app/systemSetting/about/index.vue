<template>
  <div class="about-container">
    <div class="about-content">
      <div class="content content-header">
        <div class="content-title"><h2>软件信息</h2></div>
        <hite-row>
          <hite-col :span="12">
            <span class="content-text">授权单位：上海海得控制系统股份有限公司</span>          
          </hite-col>
          <hite-col :span="12">
            <span class="content-text">使用单位：{{ form.empower }}</span>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <span class="content-text">系统版本：{{ version }}</span>
          </hite-col>
          <!-- <hite-col :span="12">
            <span class="content-text">发布时间：{{ releaseTime }}</span>
          </hite-col> -->
        </hite-row>
      </div>
      <div class="content content-main">
        <div class="content-title" style="align-self: flex-start;"><h2>授权信息</h2></div>
        <hite-row>
          <hite-col :span="12">
            <span class="content-text">许可类型：{{ form.type === 'official'? '正式': form.type === 'trial'? '试用': ''  }}</span>          
          </hite-col>
          <hite-col :span="12">
            <span class="content-text">截至日期：{{ form.endDate }}</span>          
          </hite-col>
        </hite-row>
        <div class="table-row authorized-row">
          <span class="content-text">授权节点：</span>
          <div class="content-table">
            <hite-static-table
                ref="authorizedTable"
                :value="authorizedTable"
                :config="authorizedTableConfig"
              >
            </hite-static-table>
          </div>
        </div>
        <div class="table-row used-row">
          <span class="content-text">已用节点：</span>
          <div class="content-table resize-table">
            <hite-static-table
                ref="usedTable"
                no-hover
                :value="usedTable"
                :config="usedTableConfig"
              >
            </hite-static-table>
          </div>
        </div>
        <hite-row>
          <hite-col :span="24">
            <span class="content-text">授权采集器：{{ form.samplingCount  }} 台</span>          
          </hite-col>
        </hite-row>
      </div>
      <div class="content content-footer">
        <div class="content-title"><h2>联系海得</h2></div>
        <hite-row>
          <hite-col :span="8">
            <span class="content-text">上海海得控制系统股份有限公司</span>          
          </hite-col>
          <hite-col :span="8">
            <span class="content-text">电话：60572333（总机）</span>          
          </hite-col>
          <hite-col :span="8">
            <span class="content-text">官网：www.hite.com.cn</span>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col>
            <span class="content-text">地址：上海市闵行区漕河泾开发区浦江高科技园新骏环路777号</span>
          </hite-col>
        </hite-row>
      </div>
      <div class="about-footer">
        <p>Copyright © 2023-2033 上海海得控制系统股份有限公司 All Rights Reserved.</p>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .about-container {
    height: 100%;
    padding-top: 16px;
    padding-bottom: 60px;
    // position: relative;
    overflow: auto;
    .about-content {
      width: 70%;
      min-width: 100px;
      height: 100%;
      margin: 0 auto;
      // display: flex;
      // flex-direction: column;
      .content {
        background: var(--about-content-bg);
        border-radius: 8px 8px 8px 8px;
        color: var(--basic-font-color);
        padding: 20px 55px 16px 55px;
        .content-title {
          display: inline-block;
          height: 32px;
          padding-left: 4px;
          padding-right: 4px;
      
          border-bottom: 5px solid #46A0FC;
          margin-bottom: 12px;
          > h2 {
            height: 36px;
            font-size: 24px;
            font-weight: 600;
            color: var(--basic-font-color);
            line-height: 36px;
            margin: 0;
          }
        }
        .content-text {
          display: inline-block;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          white-space: nowrap;
          height: 30px;
          line-height: 30px;
        }
        &:nth-child(n + 2) {
          margin-top: 10px;
        }
      }
      .content-main {
        .table-row {
          margin-top: 4px;
          margin-bottom: 4px;
          display: flex;
        }
        .used-row {
          width: 100%;
        }
        .content-table {
          width: 100%;
        }
      }
      .about-footer {
        height: 60px;
        line-height: 60px;
        // position: absolute;
        // bottom: 0;
        width: 100%;
        > p {
          height: 100%;
          font-size: 14px;
          font-weight: 400;
          color: var(--about-footer-p-color);
          text-align: center;
        }
      }
    }
  }

</style>