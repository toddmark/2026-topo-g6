<template>
  <el-row>
    <el-col :span="2">
      <el-scrollbar style="height:100%">
        <div style="max-height: calc(100vh - 300px);">
          <el-row>
            <el-col>布局</el-col>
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
            <el-col>基础控件</el-col>
            <el-col style="padding: 4px;">
              <draggable :clone="clone" @end="end" v-model="boxes.basic" v-bind="warehouseOptions">
                <transition-group type="transition" :name="'flip-list'" tag="div">
                  <div v-for="material in boxes.basic" :key="material.type" :name="material.type">
                    <div class="list_node"><span>{{ material.label }}</span><i :class="material.icon" style="float:right; margin-top: 6px; margin-right: 25px;"></i></div>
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
            <draggable v-model="form.elements" v-bind="designerOptions" @choose="onChoose">
              <transition-group type="transition" :name="'flip-list'" tag="el-row" style="padding:4px;min-height: calc(100vh - 390px);">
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
        <setting v-if="selectElement !=null" v-model="selectElement" :form-class="formClass">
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
