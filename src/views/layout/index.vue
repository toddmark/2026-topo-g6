<template>
    <el-container class="app-wrapper">
        <el-header height="60" style="padding:0">
            <img src="static/images/logo.png" class="logo" />
                <div class="header-menu">
                    <div v-for="(item, index) in categories" @click="getChildrenMenus(item, index)" :key="index">
                            <div class="header-menu-icon-wrapper icon">
                                <svg-icon :icon-class="item.icon" class-name="header-menu-icon" />
                            </div>
                    </div>
                </div>


            <!-- <div style="height:60px;flex:9; float: left; padding-right: 40px">
            <div class="pull-left topMenusContent" id="header-content" style="width: 100%;">
                <ul @mouseover.stop style="top: 60px;" class="topMenusItemDrop">
                    <li class="topMenusItem" :class="`${item.name==secMenu.name?'isActive':''}`" v-for="(item, index) in categories" :key="'aa' + index" @click="getChildrenMenus(item,index)">
                        <div class="iconContentCloud">
                            <svg-icon :icon-class="item.icon" class-name="header-menu-icon" />
                        </div>
                    </li>
                </ul>
            </div>
        </div> -->

            <navbar style="position: relative" />
        </el-header>
        <el-container style="padding:0">
            <el-aside width="200px" style="padding:0">
                <transition name="fade-transform" mode="out-in">
                    <sidebar :menus="secMenu" style="height: 1111px;"/>
                </transition>
            </el-aside>
            <el-main style="padding:0">
                <div class="main-container" v-if="!isOutUrl && !mainErrorPage" :style="{ 'margin-left': 0 }">
                    <tags-view @fullScreen="fullScreen" />
                    <errorPage v-if="childErrorPage"></errorPage>
                    <app-main v-else id="fullScreen" :class="{ fullSreenLayout: fullSreenLayout == true }" />
                </div>
                <el-icon v-show="false" @imgUrl="imgUrl" v-model="profile.adminXicon"></el-icon>
            </el-main>
        </el-container>
    </el-container>
    <!-- <div :class="classObj" class="app-wrapper" @mouseover="showRightMenu = false">
    </div> -->
</template>

<script src="./index.js">
</script>
    
<style lang="scss" scoped>
@import "~@/styles/mixin.scss";
@import "~@/styles/variables.scss";

.app-wrapper {
    @include clearfix;
    position: relative;
    height: 100%;

    &.mobile.openSidebar {
        position: fixed;
        top: 0;
    }
}

.logo {
    object-fit: contain;
    float: left;
    max-height: 60px;
    max-width: 200px;
    width: 200px;
    opacity: value;
    background-color: rgb(48, 65, 86);
}

.header-menu {
    background-color: rgb(48, 65, 86);
    cursor: pointer;
    height: 60px;
    width: calc(100% - 400px);
    font-size: 12px;
    position: relative;
    overflow: hidden;
    float: left; 
    padding-right: 20px;
    color: rgb(191, 203, 217);
    box-shadow: 4px 4px 40px rgba(0, 0, 0, 0.05);
    border-color: rgba(0, 0, 0, 0.05);

    &:hover {
        .header-menu-icon-wrapper {
            background-color: rgb(38, 52, 69);
        }

        .icon {
            background-color: rgb(38, 52, 69);
        }
    }

    .icon {
        width: 60px;
        height: 60px;
        padding: 6px 6px 6px 6px;
        color: rgb(191, 203, 217);
    }

    .header-menu-icon-wrapper {
        float: left;
        transition: all 0.38s ease-out;
    }

    .header-menu-icon {
        float: center;
        font-size: 48px;
    }
}

@media (max-width: 550px) {
    .header-menu-icon-wrapper {
        float: none !important;
        width: 60px;
        margin: 0 !important;

        .svg-icon {
            display: block;
            margin: 14px auto !important;
            float: none !important;
        }
    }
}
</style>

