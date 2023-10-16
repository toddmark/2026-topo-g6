<template>
  <div class="container">
    <left-right-template :leftWidth="160">
      <div slot="leftside" class="leftsideBody">
        <div class="left-flexible-wrapper">
          <ul class="hite-ul">
            <template v-for="(item, index) in list">
              <li :key="index" :class="type == item.type ? 'usual-li active' : 'usual-li'" @click="() => typeClick(item.type)">{{item.label}}</li>
            </template>
          </ul>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody">
        <section class="right-flexible-wrapper">
          <hite-static-table ref="table" :config="config" v-model="data">
            <template #headers>
              <hite-button type="primary" @click="openAdd()">新增</hite-button>
              <resource-select v-model="xx" :meta="'Resource'" :multiple="true"></resource-select>
              <span>{{ yy }}</span>
              <resource-model v-model="yy" :meta="'Resource'" :multiple="true" :manufacturer="mm"></resource-model>
              <hite-ip-range v-model="zz" :multiple="true"></hite-ip-range>
            </template>
          </hite-static-table>
        </section>
      </div>
    </left-right-template>
    
    <hite-dialog title="新增参数" :visible.sync="add.visible" width="30%" :show-close="false" :close-on-click-modal="false" 
      :close-on-press-escape="false" destroy-on-close>
      <hite-form label-position="right" label-width="120px" ref="add" class="dialog-form">
        <hite-form-item label="键" prop="name">
          <hite-input v-model="add.data.name" placeholder="请输入"></hite-input>
        </hite-form-item>
        <hite-form-item label="值" prop="label">
          <hite-input v-model="add.data.value" placeholder="请输入"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeAdd">取消</hite-button>
        <hite-button type="primary" @click="confirmAdd">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>
