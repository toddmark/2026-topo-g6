<template>
  <div class="container reportTemplateEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-permission-button type="primary" permission="report:template:add" @click="reportTemplateAdd">新增</hite-permission-button>
        <hite-permission-button type="primary" permission="report:template:view" @click="previewReportTemplate">预览</hite-permission-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="模板名称" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="模板版本" prop="version">
                      <hite-input v-model="form.version" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="描述" prop="description">
                    <hite-input v-model="form.description" type="textarea" placeholder="请输入"></hite-input>
                  </hite-form-item>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="模板内容" name="2">
              <main class="content">
                <hite-row>
                  <hite-form-item label="模板内容" prop="file">
                    <editor v-model="form.file" @init="editorInit" :options="editorOption" lang="xml" theme="chrome" height="400"></editor>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="70%" height="70%" destroy-on-close>
      <div class="dialog-wrapper">
        <div class="echarts-container" id="echarts-container">
          <template v-for="(item, index) in layout">
            <div v-if="elements[index].type=='text'" :key="item.i" :style="'text-align: center; position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'">
              <div class="text-content" :style="'width:'+elements[index].width+'px; height:'+elements[index].height+'px; font-size:' + (elements[index].fontSize? elements[index].fontSize : 14) + 'px; font-weight: ' + (elements[index].isBold? 700 : 400) + '; text-align: ' + (elements[index].textAlignment === 'Left'? 'left': elements[index].textAlignment === 'Right'? 'right': 'center') ">
                {{ elements[index].dataSource }}
              </div>
            </div>
            <pie-chart :data="elements[index]" :index="index" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='pieChart'" :key="item.i +'p'"  :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
            <bar-chart :data="elements[index]" :index="index" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='barChart'" :key="item.i +'b'"  :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
            <line-chart :data="elements[index]" :index="index" :chartHeight="item.h" :chartWidth="item.w" v-else-if="elements[index].type=='lineChart'" :key="item.i +'l'" :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'"/>
            <div v-if="elements[index].type=='table'" class="wd-table-wrapper" :key="item.i +'t'" :style="'position:absolute; left:'+item.x+'px; top:'+item.y+'px; width:'+item.w+'px; height:'+item.h+'px;'">
              <hite-static-table ref="accountTable" :value="[]" :config="elements[index].tableConfig">
              </hite-static-table>
            </div>
          </template>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPreviewVisible = false">关闭</hite-button>
      </div>
    </hite-dialog>
</div>

</template>

<script src="./reportTemplateEdit.js">

</script>

<style lang="scss" scoped>
  .reportTemplateEdit-container {
    .text-content {
      display: inline-block;
      white-space: nowrap;
      font-size: 14px;
    }
  }
  .dialog-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 20px 40px;
    background: #fff;
    .echarts-container {
      width: 100%;
      position: relative;
    }
    .wd-table-wrapper {
      height: 100%;
      overflow: auto;
    }
  }
  
  
</style>