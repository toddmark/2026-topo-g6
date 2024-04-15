<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button @click="goAdd" permission="resource:discoveryPlan:add">新增</hite-button>
            <hite-button @click="batchDel" permission="resource:discoveryPlan:del">删除</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog :title="'自动发现'" :visible="sampling.visible" width="1000px" height="80%" @close="closeSampling">
      <div style="padding:2px 12px 2px 12px;" v-if="sampling.visible">
        <hite-form ref="form" :model="params" label-width="120px" :rules="rules">
          <main class="content" style="padding:12px 1px 1px 1px;">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="采集器">
                  <sampling-select v-model="sampling.samplingAppId" @atom="startPlan"></sampling-select>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSampling">取消</hite-button>
        <hite-button @click="startPlan">开始发现</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>
