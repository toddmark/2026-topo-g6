<template>
  <el-row>
    <el-col :span="2">
      <!-- <el-scrollbar> -->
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
      <!-- </el-scrollbar> -->
    </el-col>
    <el-col :span="16">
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
                  <el-col v-for="(element, index) in form.elements" :key="'form_comp' + index">
                    <drag-pad v-model="value" :element="element" :form="form" @select="onSelect"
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
    <el-col :span="6">
      <el-scrollbar>
        <div style="max-height: calc(100vh - 325px);">
          <el-row v-if="selectElement != null">
            <el-row>
              <span>控件设置</span>
            </el-row>
            <setting v-model="selectElement" :form-class="form.dataSource.name">
            </setting>
          </el-row>
          <el-row v-else>
            <el-row>
              <span>全局设置</span>
            </el-row>
            <el-form label-width="70px">
              <el-form-item label="标签宽度">
                <el-slider v-model="form.parameters.labelWidth" :step="10" :min="120" :max="200"></el-slider>
              </el-form-item>
            </el-form>
          </el-row>
        </div>
      </el-scrollbar>
    </el-col>
  </el-row>
</template>

<script src="./designer.js"></script>
