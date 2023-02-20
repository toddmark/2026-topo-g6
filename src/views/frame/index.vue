<template>
  <el-container style="padding: 0" class="app flex-col">
    <el-header style="padding: 0; height: 70px;">
      <div class="app_header flex-row">
        <div class="header_logo flex-row">
          <div class="log-div">
            <svg-icon
              icon-class="hite-logo"
              style="width: 57px; height: 26px; vertical-align: middle;"
              class-name="app-logo"
            />
          </div>
          <span>工业网管软件</span>
        </div>
        <div class="header_menu flex-row">
          <div class="header_menu_items">
            <div
              :class="[{isActive: item.name === currentTopNav}, 'top-nav']"
              v-for="(item, index) in categories"
              @click="setLeftMenu(item, index)"
              :key="index" >
              <span>{{ item.title }}</span>
            </div>
          </div>
        </div>
      </div>
      <userbar />
    </el-header>
    <el-container style="padding: 0; height: calc(100vh - 70px)">
      <el-aside style="padding: 0" :width="lwidth+'px'"  class="left_menu_container">
        <left-menu ref="leftmenu" v-if="currentItems != null && currentItems.length > 0" :items="currentItems" v-show="isUnfold" style="height: calc(100% - 40px)"/>
        <div class="left_menu_footer">
          <i :class="[isUnfold?'el-icon-s-fold': 'el-icon-s-unfold', 'fold-icon']" @click="closeLeft"></i>
        </div>
      </el-aside>
      <div class="divider">
      </div>
      <el-main style="padding: 0">
        <el-container style="padding: 0; height: 100%;">
          <el-header style="padding: 0px 16px; background: #14161A; height: auto; border-bottom: 1px solid #343A45;">
            <div class="breadcrumb flex-row">
              <breadcrumb class="item"/>
            </div>
            <div>
              <tags-view />
            </div>
          </el-header>
          <el-main style="padding: 0; overflow: hidden;">
              <div class="app_main_container">
                <app-main />
              </div>
            </el-main>
        </el-container>
      </el-main>
    </el-container>
  </el-container>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
@import "@/styles/index.scss";

.divider {
  width: 4px;
  height: 100%;
  background-color: rgba(83, 78, 88, 1);
  text-align: center;
  position: relative;
  font-size: 40px;
  &:hover {
    cursor: col-resize;
  }
  .fold-icon {
    position: absolute;
    left: -30px;
    top: 50%;
    transform: translateY(-50%);
    cursor: pointer;
  }
}

.header_menu {
  flex: 1;
  padding-right: 120px;
  position: relative;
  // minwidth是设置段落的最小宽度,使用该属性是设置一个最小的限制,设置的元素可以比指定的元素宽
  .header_menu_items {
    height: 70px;
    display: flex;
    // margin-left: 15px;
    // justify-content: space-between;
    // div是for循环位置
    .top-nav {
      height: 100%;
      padding-left: 20px;
      padding-right: 20px;
      min-width: 50px;
      cursor:pointer;
      //cwt22.12.5修改的地方      
      &:hover{
        background: #393F50;
        color:#FFFFFF; 
      }
      // span是字体位置
      span {
        height: 70px;
        overflow-wrap: break-word;
        color: rgba(255, 255, 255, 1);
        font-size: 16px;
        text-align: left;
        white-space: nowrap;
        line-height: 70px;
      }
      &.isActive {
        background: linear-gradient(180deg, #006EF0 0%, #0459BD 100%);
        border-bottom: 2px solid #147BF4;
      }
    }
  }
}
</style>

