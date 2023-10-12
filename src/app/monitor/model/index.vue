<template>
  <el-tabs>
    <el-tab-pane label="网络设备">

      <left-right-template :leftWidth="260">
        <div slot="leftside" class="leftsideBody">
          <div class="left-flexible-wrapper">
            <ul class="hite-ul">
              <template v-for="(item, index) in list">
                <li :key="index" :class="current == item.value ? 'usual-li active' : 'usual-li'"
                  @click="() => leftClick(item.value)">{{ item.label }}({{ item.value }})</li>
              </template>
            </ul>
          </div>
        </div>
        <div slot="rightside" class="rightsideBody">
          <section class="right-flexible-wrapper" style="padding:10px">
          </section>
        </div>
      </left-right-template>
    </el-tab-pane>
  </el-tabs>
</template>

<script src="./index.js"></script>
