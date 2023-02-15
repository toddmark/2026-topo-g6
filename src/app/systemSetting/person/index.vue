<template>
  <div class="container person-container">
    <left-right-template :leftWidth="284" height="100%" containerBackGroundColor="#14161A">
      <div class="leftsideBody" slot="leftside">
        <org-tree 
          :nodeClick="getOrgPersons"
          ref="orgTree"
        />
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="btns-wrapper">
        </div>
        
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :config="config" :page="page" @load="getPersonList">
            <template #headers>     
              <hite-button type="primary" @click="addPerson">新增</hite-button>
              <hite-button type="primary" @click="batchDelPerson">删除</hite-button>
              <!-- <hite-button type="primary" @click="importPerson">导入</hite-button>
              <hite-button type="primary" @click="exportPerson">导出</hite-button> -->
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .person-container {
    .btns-wrapper {
      padding-bottom: 12px;
    }
    .scrollbar-wrapper {
      overflow-x: hidden;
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