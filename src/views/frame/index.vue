<template>
    <el-container style="padding: 0" class="app flex-col">
        <el-header style="padding: 0" height="60px">
            <div class="app_header flex-row">
                <div class="header_logo flex-row">
                    <div class="flex-col">
                        <svg-icon icon-class="hite-logo" style="width:57px; height:26px;" class-name="app-logo" />
                    </div>
                    <span>工业网管软件</span>
                </div>
                <div class="header_menu flex-row" style="width: calc(100% - 240px)">
                    <div class="header_menu_items">
                        <div v-for="(item, index) in categories" @click="setLeftMenu(item, index)" :key="index">
                            <span>{{ item.title }}</span>
                        </div>
                    </div>
                </div>
            </div>
            <userbar />
        </el-header>
        <el-container style="padding: 0; height: calc(100vh - 60px);">
            <el-aside style="padding: 0" width="240px" class="left_menu_container">
                <left-menu />
            </el-aside>
            <el-main style="padding: 0;">
                <el-container style="padding: 0;">
                    <el-header style="padding: 0" height="96px">
                        <div class="breadcrumb flex-row">
                            <breadcrumb class="item" />
                        </div>
                        <div>
                            <tags-view />
                        </div>
                    </el-header>
                    <el-main style="padding: 0;">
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
</style>

