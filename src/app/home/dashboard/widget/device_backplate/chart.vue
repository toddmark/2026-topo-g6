<template>
  <div class="container widgetChart-container">
    <div class="device-backplate-container" ref="container">
      <img-setting
        class="device-backplate-image"
        v-if="src"
        v-model="src"
        :category="boardCategory"
        :disabled="true"
        :wh="wh"
      />
      <no-data v-else text="暂无该设备对应型号的背板数据" class="device-backplate-empty"></no-data>
    </div>
  </div>
</template>

<script src="./chart.js"></script>

<style lang="scss" scoped>
.device-backplate-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: auto;

  .device-backplate-image{
    display: flex;
    flex-direction: row;
    justify-content: center;
  }

  .device-backplate-empty{
    width: 100%;
    text-align: center;
  }
}
</style>
