<template>
  <div class="about-container">
    <div class="about-content">
      <div class="content content-header">
        <div class="content-title"><h2>软件信息</h2></div>
        <div class="content-row-wrapper">
          <hite-row class="content-row" :gutter="32">
            <hite-col :span="12">
              <div class="content-text">
                <div class="label">授权单位：</div>
                <div class="value">上海海得控制系统股份有限公司</div>
              </div>
            </hite-col>
            <hite-col :span="12">
              <div class="content-text">
                <div class="label">使用单位：</div>
                <div class="value">{{ form.empower }}</div>
              </div>
            </hite-col>
          </hite-row>
          <hite-row class="content-row" :gutter="32">
            <hite-col :span="12">
              <div class="content-text">
                <div class="label">系统版本：</div>
                <div class="value">{{ version ? 'V' + version : '' }}</div>
              </div>
            </hite-col>
            <!-- <hite-col :span="12">
              <div class="content-text">
                <div class="label">发布时间：</div>
                <div class="value">{{ releaseTime }}</div>
              </div>
            </hite-col> -->
          </hite-row>
        </div>
      </div>
      <div class="content content-main">
        <div class="content-title"><h2>授权信息</h2></div>
        <div class="content-row-wrapper">
          <hite-row class="content-row" :gutter="32">
            <hite-col :span="12">
              <div class="content-text">
                <div class="label">许可类型：</div>
                <div class="value">{{ form.type === 'official'? '正式': form.type === 'trial'? '试用': '' }}</div>
              </div>
            </hite-col>
            <hite-col :span="12">
              <div class="content-text">
                <div class="label">授权时效：</div>
                <div class="value">{{ form.endDate ? `${form.endDate}到期` : "" }}</div>
              </div>
            </hite-col>
          </hite-row>
          <hite-row class="content-row content-row-licensed" :gutter="32">
            <hite-col :span="24">
              <div class="content-text">
                <div class="label">许可内容：</div>
                <div class="value">{{ licensedContent }}</div>
              </div>
            </hite-col>
          </hite-row>
          <hite-row class="content-row content-row-usedNode" :gutter="32">
            <hite-col :span="24">
              <div class="content-text">
                <div class="label label-usedNode">已用节点：</div>
                <div class="value">
                  <hite-static-table
                      ref="usedTable"
                      no-hover
                      :value="usedTable"
                      :config="usedTableConfig"
                    >
                  </hite-static-table>
                </div>
              </div>
            </hite-col>
          </hite-row>
        </div>
      </div>
      <div class="content content-footer">
        <div class="content-title"><h2>联系海得</h2></div>
        <div class="content-row-wrapper">
          <hite-row class="content-row" :gutter="32">
            <hite-col :span="12">
              <div class="content-text">
                <div class="label">电话：</div>
                <div class="value">021-60572333<span class="tel-desc">（总机）</span></div>
              </div>
            </hite-col>
            <hite-col :span="12">
              <div class="content-text">
                <div class="label">官网：</div>
                <div class="value">www.hite.com.cn</div>
              </div>
            </hite-col>
          </hite-row>
          <hite-row class="content-row" :gutter="32">
            <hite-col :span="24">
              <div class="content-text">
                <div class="label">地址：</div>
                <div class="value">上海市闵行区漕河泾开发区浦江高科技园新骏环路777号</div>
              </div>
            </hite-col>
          </hite-row>
        </div>
      </div>
      <div class="about-footer">
        <p>Copyright © 2023-2033 上海海得控制系统股份有限公司 All Rights Reserved.</p>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .about-container {
    height: 100%;
    overflow: auto;
    padding: 16px 0;
    .about-content {
      width: 70%;
      min-width: 100px;
      margin: 0 auto;
      .content {
        background: var(--about-content-bg);
        margin-top: 10px;
        padding: 20px 55px;
        border-radius: 8px;
        .content-row-wrapper {
          .content-row {
            margin-top: 8px;
            &:first-child {
              margin-top: 16px;
            }
          }
          .content-row-licensed {
            margin-top: 15px;
          }
          .content-row-usedNode {
            margin-top: 6px;
          }
        }
        .content-title {
          display: inline-block;
          position: relative;
          &::after {
            content: "";
            position: absolute;
            z-index: 1;
            left: 0;
            right: 0;
            bottom: 3px;
            height: 5px;
            background: var(--about-title-underline-color);
          }
          h2 {
            position: relative;
            z-index: 2;
            font-size: 24px;
            font-weight: 600;
            color: var(--basic-font-color);
            line-height: 32px;
            margin: 0;
          }
        }
        .content-text {
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          line-height: 22px;
          .label {
            float: left;
          }

          .label-usedNode {
            line-height: 40px;
          }

          .value {
            overflow: hidden;
            word-break: break-all;
          }
        }
      }
      .content-header {
        margin-top: 0;
      }
      .content-main {
        padding-bottom: 25px;
      }
      .content-footer {
        padding-bottom: 28px;
      }
      .about-footer {
        margin-top: 17px;
        text-align: center;
        color: var(--about-footer-p-color);
        font-size: 14px;
        font-weight: 400;
        line-height: 22px;
      }
    }
    .tel-desc {
      color: var(--about-footer-p-color);
    }
  }
  ::v-deep {
    .static-table-container .static-table-wrapper .headerCellClassName .cell {
      height: 40px;
      line-height: 40px;
    }
  }
</style>