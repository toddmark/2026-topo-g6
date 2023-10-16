<template>
  <el-tabs>
    <el-tab-pane label="网络设备">
      <left-right-template :leftWidth="220">
        <div slot="leftside" class="leftsideBody">
          <div class="left-flexible-wrapper">
            <ul class="hite-ul">
              <template v-for="(item, index) in list">
                <li :key="index" :class="current == item.value ? 'usual-li active' : 'usual-li'"
                  @click="() => leftClick(item.value)">{{ item.label }}({{ item.value }})</li>
              </template>
            </ul>
          </div>
        </div>
        <div slot="rightside" class="rightsideBody">
          <section class="right-flexible-wrapper" style="padding:10px">
            <hite-static-table ref="table" :config="config" v-model="data">
              <template #headers>
                <hite-button type="primary" @click="openAdd()">新增</hite-button>
              </template>

              <template v-slot:expand="expand">
                <div>
                  <hite-static-table ref="cTable" :config="cConfig" v-model="expand.row.children">
                  </hite-static-table>
                </div>
              </template>
            </hite-static-table>
          </section>
        </div>
      </left-right-template>
      <hite-dialog title="新增" :visible.sync="add.visible" width="30%" :show-close="false" :close-on-click-modal="false"
        :close-on-press-escape="false" destroy-on-close>
        <hite-form label-position="right" label-width="120px" ref="add" class="dialog-form">
          <hite-form-item label="标识" prop="name">
            <hite-input v-model="add.data.name" placeholder="请输入"></hite-input>
          </hite-form-item>
          <hite-form-item label="名称" prop="label">
            <hite-input v-model="add.data.label" placeholder="请输入"></hite-input>
          </hite-form-item>
          <hite-form-item label="厂商" prop="label">
            <hite-select v-model="add.data.manufacturer" :enum="'network_manufacturer'" :disabled="true"></hite-select>
          </hite-form-item>
        </hite-form>
        <div slot="footer" class="dialog-footer">
          <hite-button @click="closeAdd">取消</hite-button>
          <hite-button type="primary" @click="confirmAdd">确定</hite-button>
        </div>
      </hite-dialog>
      <hite-dialog title="编辑" :visible.sync="edit.visible" width="30%" :show-close="false" :close-on-click-modal="false"
        :close-on-press-escape="false" destroy-on-close>
        <hite-form label-position="right" label-width="120px" ref="edit" class="dialog-form">
          <hite-form-item label="标识" prop="name">
            <hite-input v-model="edit.data.name" placeholder="请输入" :disabled="true"></hite-input>
          </hite-form-item>
          <hite-form-item label="名称" prop="label">
            <hite-input v-model="edit.data.label" placeholder="请输入"></hite-input>
          </hite-form-item>
        </hite-form>
        <div slot="footer" class="dialog-footer">
          <hite-button @click="closeEdit">取消</hite-button>
          <hite-button type="primary" @click="confirmEdit">确定</hite-button>
        </div>
      </hite-dialog>
    </el-tab-pane>
  </el-tabs>
</template>

<script src="./index.js"></script>
