<template>
  <el-row>
    <el-col :span="2">
      <el-scrollbar style="height:100%">
        <div style="max-height: calc(100vh - 320px);">
          <el-collapse v-model="activeNames">
            <el-collapse-item title="布局" name="layout">
              <el-col>
                <draggable :clone="clone" @end="end" v-model="boxes.layout" v-bind="warehouseOptions">
                  <transition-group type="transition" :name="'flip-list'" tag="div">
                    <div v-for="material in boxes.layout" :key="material.type" :name="material.type">
                      <div><span>{{ material.label }}</span><i :class="material.icon" style="float:right;"></i></div>
                    </div>
                  </transition-group>
                </draggable>
              </el-col>
            </el-collapse-item>
            <el-collapse-item title="基础控件" name="basic">
              <el-col>
                <draggable :clone="clone" @end="end" v-model="boxes.basic" v-bind="warehouseOptions">
                  <transition-group type="transition" :name="'flip-list'" tag="div">
                    <div v-for="material in boxes.basic" :key="material.type" :name="material.type">
                      <div><span>{{ material.label }}</span><i :class="material.icon"
                          style="float:right; margin-right: 25px;"></i></div>
                    </div>
                  </transition-group>
                </draggable>
              </el-col>
            </el-collapse-item>
          </el-collapse>
        </div>
      </el-scrollbar>
    </el-col>
    <el-col :span="16">
      <el-scrollbar style="height:100%">
        <div style="max-height: calc(100vh - 280px);">
          <el-container>
            <el-header>
              <span>预留的按钮区域</span>
            </el-header>
            <draggable v-model="form.elements" v-bind="designerOptions" @choose="onChoose">
              <transition-group type="transition" :name="'flip-list'" tag="el-row"
                style="padding:4px;min-height: calc(100vh - 390px);">
                <el-col v-for="(element, index) in form.elements" :key="'form_comp' + index">
                  <drag-pad v-model="value" :element="element" @select="onSelect">
                  </drag-pad>
                </el-col>
              </transition-group>
            </draggable>
          </el-container>
        </div>
      </el-scrollbar>
    </el-col>
    <el-col :span="6">
      <el-row>
        <setting v-if="selectElement != null" v-model="selectElement" :form-class="form.dataSource.name">
        </setting>
        <span v-else>
          <el-form label-width="70px">
            <el-form-item>
              <el-input v-model="form.parameters.labelWidth"></el-input>
            </el-form-item>
          </el-form>
        </span>
      </el-row>
    </el-col>
  </el-row>
</template>

<script src="./designer.js"></script>
