<template>
  <el-container>
    <el-header>
      <el-button type="text" @click="addFilter(currentValue)">新增</el-button>
    </el-header>
    <el-main>
      <el-tree :data="currentValue.filters" default-expand-all node-key="index" :expand-on-click-node="false"
        :props="defaultProps">
        <span slot-scope="{node, data}">
          <el-row :gutter="20">
            <el-col :span="2" style="width:200px">
              <span style="padding-right: 20px;">{{ aliasMap[data.index] }}</span>
              <hite-select v-if="data.sc" v-model="data.condition" :options="[{'value':'and', 'label': '且'}, {'value':'or', 'label': '或'}]"  style="width:80px">
              </hite-select>
            </el-col>
            <el-col :span="6">
              <hite-select v-model="data.column" :options="columns"></hite-select>
            </el-col>
            <el-col :span="4">
              <hite-select v-model="data.comparison" :enum="'system_comparison'">
              </hite-select>
            </el-col>
            <el-col :span="6">
              <el-input  v-model="data.params"></el-input>
            </el-col>
            <el-col :span="1">
              <i class="el-icon-plus" @click="addFilter(data)">
              </i>
            </el-col>
            <el-col :span="1">
              <i class="el-icon-minus" @click="deleteFilter(node, data)">
              </i>
            </el-col>
          </el-row>
        </span>
      </el-tree></el-main>
    <el-footer>
      <span>表达式：{{ expressionShow }}</span>
    </el-footer>
  </el-container>
</template>

<script src="./main.js"></script>
