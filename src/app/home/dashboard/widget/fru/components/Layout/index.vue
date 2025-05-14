<template>
  <div class="fru-layout">
    <div class="class-group-wrapper">
      <class-checkbox-group
        class="class-checkbox-group"
        :value="checkClassMap"
        :options="fruClassOptions"
      />
      <dev-btn v-if="isDevRole" :settingData="settingData" />
    </div>
    <el-row class="fru-layout-row">
      <template v-for="fruClassItem in fruClassList">
        <template v-if="fruClassItem.list.length > 0">
          <template v-for="fruData in fruClassItem.list">
            <el-col
              v-show="checkClassMap[fruClassItem.name]"
              :span="span"
              :key="fruData.id"
            >
              <div class="card-wrapper">
                <card :data="fruData" />
              </div>
            </el-col>
          </template>
        </template>
      </template>
    </el-row>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.fru-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.class-group-wrapper {
  padding: 0 15px 12px 12px;
  border-bottom: 1px solid var(--basic-border-color);
  display: flex;
  .class-checkbox-group {
    flex: 1;
  }
}
.card-wrapper {
  margin-left: 8px;
  margin-top: 8px;
  position: relative;
}
.fru-layout-row {
  padding-right: 8px;
  padding-bottom: 8px;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}
.divide-line {
  background: var(--basic-border-color);
  height: 1px;
}
</style>
