<template>
  <div class="outer-container">
    <div class="about-container">
      <div class="about-content">
        <div class="content-left">
          <svg-icon     
            icon-class="about"
            style="height:100%;width:100%;"
            class-name="about"
          />
        </div>
        <div class="content-right">
          <div class="content content-header">
            <div class="content-title"><h2>软件信息</h2></div>
            <hite-row>
              <hite-col :span="10">
                <span class="content-text">授权单位：上海海得控制系统股份有限公司</span>          
              </hite-col>
              <hite-col :span="6">
                <span class="content-text">版本：{{ version }}</span>
              </hite-col>
              <hite-col :span="8">
                <span class="content-text">发布时间：2022-02-17</span>
              </hite-col>
            </hite-row>
            <hite-row>
              <hite-col>
                <span class="content-text">使用单位：内蒙古平庄煤业( 集团) 有限责任公司</span>
              </hite-col>
            </hite-row>
          </div>
          <div class="content content-main">
            <div class="content-title"><h2>授权信息</h2></div>
            <hite-row>
              <hite-col :span="6">
                <span class="content-text">授权形式：正式</span>          
              </hite-col>
              <hite-col :span="12">
                <span class="content-text">授权时效：2022-08-20 00:00:00 到期</span>          
              </hite-col>
            </hite-row>
            <hite-row>
              <hite-col :span="6">
                <span class="content-text">授权节点：总节点 600</span>
              </hite-col>
              <hite-col :span="6">
                <span class="content-text">已用节点 420</span>
              </hite-col>
              <hite-col :span="6">
                <span class="content-text">剩余节点 100</span>
              </hite-col>
            </hite-row>
            <hite-row>
              <hite-col :span="12">
                <span class="content-text">已用节点信息：</span>
              </hite-col>
            </hite-row>
            <div class="table-col">
              <hite-static-table
                  ref="table"
                  :value="table"
                  :config="tableConfig"
                >
              </hite-static-table>
            </div>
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
        </div>
      </div>
    </div>
    <div class="about-footer">
      <p>Copyright © 2023-2033 上海海得控制系统股份有限公司 All Rights Reserved.</p>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .outer-container {
    height: 100%;
    padding: 45px 85px 0px;
    display: flex;
    flex-direction: column;
    .about-container {
      flex: 1;
      overflow: hidden;
      .about-content {
        height: 100%;
        display: flex;
        .content-left {
          height: 100%;
          width: 191px;
        }
        .content-right {
          height: 100%;
          flex: 1;
          padding: 28px 69px 28px 85px;
          background: linear-gradient(180deg, #3D4453 0%, #262A34 100%);
          display: flex;
          flex-direction: column;
          border-radius: 0 8px 8px 0;
          .content {
            .content-title {
              height: 32px;
              padding-left: 4px;
              width: 110px;
              border-bottom: 5px solid #0758EE;
              margin-top: 16px;
              margin-bottom: 16px;
              > h2 {
                height: 36px;
                font-size: 24px;
                font-weight: 600;
                color: #FFFFFF;
                line-height: 36px;
                margin: 0;
              }
            }
            .content-text {
              font-size: 14px;
              font-weight: 400;
              color: #FFFFFF;
              height: 38px;
              line-height: 38px;
            }
          }
          .content-main {
            flex: 1;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            .table-col {
              flex: 1;
              overflow: hidden;
            }
          }
        }
      }
    }
    .about-footer {
      height: 62px;
      line-height: 62px;
      > p {
        margin: 0;
        height: 100%;
        font-size: 14px;
        font-weight: 400;
        color: #ABB0BB;
        text-align: center;
      }
    }
  }

</style>