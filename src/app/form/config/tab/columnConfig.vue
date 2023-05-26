<template>
  <el-collapse v-model="activeNames">
    <el-collapse-item title="预览" name="overview">
    </el-collapse-item>
    <el-collapse-item title="设置" name="setting">
      <el-row>
        <draggable :clone="clone" @end="end" v-model="columns" v-bind="warehouseOptions">
          <transition-group type="transition" :name="'flip-list'" tag="div">
            <el-col :span="3" v-for="(column, index) in columns" :key="index">
            </el-col>
          </transition-group>
        </draggable>
        <el-col :span="3">+</el-col>
      </el-row>
    </el-collapse-item>
  </el-collapse>
</template>

<script src="./columnConfig.js"></script>
