<template>
  <el-container>
    <el-header v-if="!readonly">
      <el-button type="text" @click="addFilter(currentValue)">新增</el-button>
    </el-header>
    <el-main>
      <el-tree :data="currentValue.filters" default-expand-all node-key="index" :expand-on-click-node="false"
        :props="defaultProps">
        <span slot-scope="{node, data}">
          <el-row :gutter="20" :span="24">
            <el-col :span="2" style="width:100px">
              <span style="padding-right: 20px;">{{ aliasMap[data.index] }}</span>
            </el-col>
            <el-col :span="5">
              <hite-select v-model="data.column" :options="columns" :disabled="readonly"></hite-select>
            </el-col>
            <el-col :span="3">
              <hite-select v-model="data.comparison" :enum="'system_comparison'" :disabled="readonly">
              </hite-select>
            </el-col>
            <el-col :span="5">
              <el-input  v-model="data.params" :readonly="readonly"></el-input>
            </el-col>
            <el-col :span="3">
              <hite-select v-model="data.condition" :options="[{'value':'and', 'label': '且'}, {'value':'or', 'label': '或'}]"  :disabled="readonly">
              </hite-select>
            </el-col>
            <template  v-if="!readonly">
              <el-col :span="1">
                <i class="el-icon-plus" @click="addFilter(data)" v-if="mode=='tree'">
                </i>
              </el-col>
              <el-col :span="1">
                <i class="el-icon-minus" @click="deleteFilter(node, data)">
                </i>
              </el-col>
            </template>
          </el-row>
        </span>
      </el-tree></el-main>
    <el-footer>
      <span>表达式：{{ expressionShow }}</span>
    </el-footer>
  </el-container>
</template>

<script src="./main.js"></script>
