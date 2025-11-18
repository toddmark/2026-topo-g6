<template>
  <div class="about-container">
    <div class="about-content">
      <div class="content-wrapper">
        <div class="content content-header">
          <div class="content-title"><h2>软件信息</h2></div>
          <div class="content-row-wrapper">
            <hite-row class="content-row" :gutter="32">
              <hite-col :span="12">
                <div class="content-text">
                  <div class="label">授权版本：</div>
                  <div class="value">{{ aboutConfig.software }}{{ version ? ' V' + version : '' }}</div>
                </div>
              </hite-col>
              <hite-col :span="12">
                <div class="content-text">
                  <div class="label">使用单位：</div>
                  <div class="value">{{ form.empower }}</div>
                </div>
              </hite-col>
            </hite-row>
            <hite-row v-if="!isSegmentIpRole" class="content-row" :gutter="32">
              <hite-col :span="12">
                <div class="content-text">
                  <div class="label">许可类型：</div>
                  <div class="value">{{ type2Label[form.type] ? type2Label[form.type] : "" }}</div>
                </div>
              </hite-col>
              <hite-col :span="12">
                <div class="content-text">
                  <div class="label">许可期限：</div>
                  <div class="value">{{ computedEndDate }}</div>
                </div>
              </hite-col>
            </hite-row>
            <hite-row v-if="!isSegmentIpRole" class="content-row" :gutter="32">
              <hite-col :span="24">
                <div class="content-text">
                  <div class="label">许可定义：</div>
                  <div class="value" v-html="licensedContent"></div>
                </div>
              </hite-col>
            </hite-row>
            <hite-row v-if="!isSegmentIpRole" class="content-row" :gutter="32">
              <hite-col :span="24">
                <hite-static-table
                    ref="usedTable"
                    no-hover
                    :header-cell-style="rowClass"
                    :value="usedTable"
                    :config="usedTableConfig"
                  >
                </hite-static-table>
              </hite-col>
            </hite-row>
          </div>
        </div>
        <div class="content content-footer">
          <div class="content-left">
            <div class="content-title"><h2>服务信息</h2></div>
            <div class="content-row-wrapper">
              <template v-if="form.type === 'forever'">
                <hite-row class="content-row" :gutter="32">
                  <hite-col :span="24">
                    <div class="content-text">
                      <div class="label">服务期限：</div>
                      <div class="value">
                        <hite-cell-tooltip :value="form.serviceDate" />
                      </div>
                    </div>
                  </hite-col>
                </hite-row>
              </template>
              <hite-row class="content-row" :gutter="32">
                <hite-col :span="24">
                  <div class="content-text">
                    <div class="label">服务单位：</div>
                    <div class="value">
                      <hite-cell-tooltip :value="form.providerCompany" />
                    </div>
                  </div>
                </hite-col>
              </hite-row>
              <hite-row class="content-row" :gutter="32">
                <hite-col :span="24">
                  <div class="content-text">
                    <div class="label">公司电话：</div>
                    <div class="value">
                      <hite-cell-tooltip :value="form.companyPhone" />
                    </div>
                  </div>
                </hite-col>
              </hite-row>
              <hite-row class="content-row" :gutter="32">
                <hite-col :span="24">
                  <div class="content-text">
                    <div class="label">公司网址：</div>
                    <div class="value">
                      <hite-cell-tooltip :value="form.companyWebsite" />
                    </div>
                  </div>
                </hite-col>
              </hite-row>
            </div>
          </div>
          <div v-if="form.qrcode" class="content-right">
            <img class="qr-code" :src="$getPicUrl(form.qrcode)" style="height: 140px; width: 140px;" />
          </div>
        </div>
      </div>
      <div class="about-footer">
        <p>{{ systemAuthorization }}</p>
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
      min-height: 100%;
      display: flex;
      flex-direction: column;
      .content-wrapper {
        flex: 1;
      }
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
        margin-top: 8px;
        padding-bottom: 17px;
        display: flex;
        .content-left {
          flex: 1;
        }
        .content-right {
          .qr-code {
            margin-top: 8px;
          }
        }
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
