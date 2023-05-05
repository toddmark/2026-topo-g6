<template>
  <div class="about-container">
    <div class="about">
      <div class="left-about" >
       <svg-icon     
        icon-class="about"
        style="margin:0%;height:100%;width:100%;padding:0%"
        class-name="about"
        />
      </div>
      <div class="right-about">
        <hite-row>
          <hite-col :span="2"> </hite-col>
          <hite-col :span="22">
            <span class="aboutTitle">软件信息</span>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="2"> </hite-col>
          <hite-col :span="8">
            <span class="aboutContent">授权单位：上海海得控制系统股份有限公司</span>
          </hite-col>
          <hite-col :span="7">
            <span class="aboutContent">版本: v1.0.0</span>
          </hite-col>
          <hite-col :span="7">
            <span class="aboutContent"
              >发布时间: 2022-02-17</span
            >
          </hite-col>
        </hite-row>

        <hite-row>
          <hite-col :span="2"> </hite-col>
          <hite-col :span="22">
            <span class="aboutContent">使用单位：内蒙古平庄煤业( 集团) 有限责任公司</span>
          </hite-col>
        </hite-row>

        <hite-row>
          <hite-col :span="2"> </hite-col>
          <hite-col :span="22">
            <span class="aboutTitle">授权信息</span>
          </hite-col>
        </hite-row>

        <hite-row>
          <hite-col :span="2"> </hite-col>
          <hite-col :span="22">
            <span class="aboutContent"
              >授权时效：2022-08-20</span
            >
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="2"> </hite-col>
          <hite-col :span="22">
            <span class="aboutContent"
              >授权节点：</span
            >
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="2"> </hite-col>
          <hite-col :span="20">
            <hite-static-table
                ref="table"
                :value="table"
                :config="tableConfig"
              >
            </hite-static-table>
          </hite-col>
        </hite-row>
          <hite-row>
            <hite-col :span="2"> </hite-col>
            <hite-col :span="22">
              <span class="aboutTitle">联系信息</span>
            </hite-col>
          </hite-row>

          <hite-row>
            <hite-col :span="2"> </hite-col>
            <hite-col :span="7">
              <span class="aboutContent">上海海得控制系统股份有限公司</span>
            </hite-col>
            <hite-col :span="7">
              <span class="aboutContent">电话：60572333（总机）</span>
            </hite-col>
            <hite-col :span="8">
              <span class="aboutContent">官网：www.hite.com</span>              
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="2"> </hite-col>
            <hite-col :span="22">
              <span class="aboutContent">地址：上海市闵行区漕河泾开发区浦江高科技园新骏环路777号</span>              
            </hite-col>
          </hite-row>
        
      </div>
    </div>

    <div class="foot-about">
      <span>CopyRight@2023-2033 上海海得控制系统股份有限公司 All Rights Reserved.</span>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.about-container {
    height: 100%;
    display: flex;
    flex-direction: column;

    overflow: auto;
    position: static !important;

    .about {
        margin-left: 223px;
        margin-right: 223px;
        background: linear-gradient(180deg, #393E4B 0%, #21242C 100%);
        box-shadow: 0px 0px 4px 0px rgba(0, 0, 0, 0.25);
        border-radius: 8px 8px 8px 8px;
        opacity: 1;
        display: flex;
        flex-direction:row;
    }
    .left-about {
        width: 200px;
        position: relative;
    }
    .right-about {
        font-family: PingFang SC-Semibold, PingFang SC;
        color: #FFFFFF;
        flex: 1;
        overflow: auto;
        .aboutTitle {
            width: 99px;
            height: 36px;
            font-size: 22px;
            font-family: PingFang SC-Semibold, PingFang SC;
            color: #FFFFFF;
            float: left;
            margin-top: 33px;
            border-bottom: 5px solid #0758EE;
        
        }
        .aboutContent {
            margin-top: 10px;
            font-size: 14px;
            font-family: PingFang SC-Regular, PingFang SC;
            color: #FFFFFF;
            line-height: 22px;
            float: left;
        }
    }
    .foot-about {
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        margin-top: 20px;
        align-items: center;
        color: white;
        font-size: 10px;
    }
    //给el-col加一个透明边框，这样即使没有内容，也会默认占据空间。视图渲染就不会出错了。
    .el-col {
        border: 1px solid transparent;
    }
}


</style>