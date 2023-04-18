<template>
  <el-row>
    <el-col :span="2">
      <div style="max-height: calc(100vh - 325px);">
        <el-collapse v-model="activeNames">
          <el-collapse-item title="布局" name="layout">
            <draggable :clone="clone" @end="end" v-model="boxes.layout" v-bind="warehouseOptions">
              <transition-group type="transition" :name="'flip-list'" tag="div">
                <el-row v-for="material in boxes.layout" :key="material.type" :name="material.type">
                  <div><span style="margin-left: 15px;">{{ material.label }}</span><i :class="material.icon"
                      style="float:right;"></i></div>
                </el-row>
              </transition-group>
            </draggable>
          </el-collapse-item>
          <el-collapse-item title="基础控件" name="basic">
            <draggable :clone="clone" @end="end" v-model="boxes.basic" v-bind="warehouseOptions">
              <transition-group type="transition" :name="'flip-list'" tag="div">
                <el-row v-for="material in boxes.basic" :key="material.type" :name="material.type">
                  <div><span style="margin-left: 15px;">{{ material.label }}</span><i :class="material.icon"
                      style="float:right; margin-top: 5px; margin-right: 25px;"></i></div>
                </el-row>
              </transition-group>
            </draggable>
          </el-collapse-item>
        </el-collapse>
      </div>
    </el-col>
    <el-col :span="15">
      <el-scrollbar>
        <div style="max-height: calc(100vh - 325px);">
          <el-container>
            <el-header>
              <span>预留的按钮区域</span>
            </el-header>
            <el-main>
              <draggable v-model="form.elements" v-bind="designerOptions" @choose="onChoose">
                <transition-group type="transition" :name="'flip-list'" tag="el-row"
                  style="padding:4px;min-height: calc(100vh - 450px);">
                  <el-col v-for="(element, index) in form.elements" :key="'design_ele' + index">
                    <drag-pad :data="data" :element="element" :form="form" @select="onSelect"
                      @delete="() => { onDelete(index); }">
                    </drag-pad>
                  </el-col>
                </transition-group>
              </draggable>
            </el-main>
          </el-container>
        </div>
      </el-scrollbar>
    </el-col>
    <el-col :span="7">
      <el-card :body-style="{ padding: '0px' }">
        <div slot="header">
          <span v-if="selectElement != null">控件({{selectElement.type}})设置</span>
          <span v-else>页面设置</span>
          <el-button v-if="selectElement != null" style="float: right; padding: 3px 0" type="text" @click="toFormSetting">返回</el-button>
        </div>
        <el-scrollbar>
          <div style="max-height: calc(100vh - 380px);">
            <setting v-if="selectElement != null" v-model="selectElement" :form-class="form.dataSource.name">
            </setting>
            <form-setting v-else v-model="form"></form-setting>
          </div>
        </el-scrollbar>
        <el-row>
        </el-row>
      </el-card>
    </el-col>
  </el-row>
</template>

<script src="./designer.js"></script>
