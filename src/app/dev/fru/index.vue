<template>
  <div class="container fru-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="tree-wrapper">
          <hite-tree
            class="filter-tree"
            ref="tree"
            :data="tree"
            :highlight-current="true"
            :expand-on-click-node="false"
            node-key="id"
            default-expand-all
            :render-content="renderContent"
            @current-change="nodeClick"
          >
          </hite-tree>
        </div>
      </div>
      <div slot="rightside" style="height: 100%">
        <type-table v-if="isRoot"></type-table>
        <content-table
          v-else-if="selectedFruType"
          :fruType="selectedFruType"
        ></content-table>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped></style>
