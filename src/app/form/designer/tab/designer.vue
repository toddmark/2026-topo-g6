<template>
  <el-row>
    <el-col :span="2">
      <el-scrollbar style="height:100%">
        <div style="max-height: calc(100vh - 300px); background: #ffffff;">
          <el-row>
            <el-col style="color: #303133; background: #eee;">布局</el-col>
            <el-col style="padding: 4px;">
              <draggable :clone="clone" @end="end" v-model="boxes.layout" v-bind="warehouseOptions">
                <transition-group type="transition" :name="'flip-list'" tag="div">
                  <div v-for="material in boxes.layout" :key="material.type" :name="material.type">
                    <div class="list_node"><span>{{ material.label }}</span><i :class="material.icon" style="float:right; margin-top: 6px;"></i></div>
                  </div>
                </transition-group>
              </draggable>
            </el-col>
          </el-row>
          <el-row>
            <el-col style="color: #303133; background: #eee;">基础控件</el-col>
            <el-col style="padding: 4px;">
              <draggable :clone="clone" @end="end" v-model="boxes.basic" v-bind="warehouseOptions">
                <transition-group type="transition" :name="'flip-list'" tag="div">
                  <div v-for="material in boxes.basic" :key="material.type" :name="material.type">
                    <div class="list_node"><span>{{ material.label }}</span><i :class="material.icon" style="float:right; margin-top: 6px;"></i></div>
                  </div>
                </transition-group>
              </draggable>
            </el-col>
          </el-row>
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
            <draggable v-model="form.elements" v-bind="designerOptions">
              <transition-group type="transition" :name="'flip-list'" tag="el-row" style="background: #ffffff; padding:4px;min-height: calc(100vh - 390px);">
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
        <setting v-if="selectElement !=null" v-model="selectElement" :meta-class="metaClass">
        </setting>
        <span v-else>设置区域</span>
      </el-row>
    </el-col>
  </el-row>
</template>

<script src="./designer.js"></script>
