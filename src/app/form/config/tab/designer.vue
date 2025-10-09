<template>
  <div class="form-designer">
    <div class="left-side">
      <hite-collapse :value="['layout', 'basic', 'advanced']">
        <hite-collapse-item name="layout">
          <template slot="title">
            <svg-icon
              icon-class="designer-layout"
              class-name="designer-layout"
              style="width: 20px; height: 20px;"
            />
            <span style="margin-left: 4px; margin-right: 8px;">布局</span>
          </template>
          <div class="components-wrapper clearfix">
            <draggable :clone="clone" @end="end" v-model="boxes.layout" v-bind="warehouseOptions">
              <transition-group type="transition" :name="'flip-list'" tag="div">
                <div class="components-item" v-for="material in boxes.layout" :key="material.type" :name="material.type">
                  <div class="components-item-inner">
                    <div class="icon">
                      <svg-icon
                        :icon-class="material.icon"
                        class-name="component-icon"
                        style="width: 100%; height: 100%;"
                      />
                    </div>
                    <p class="title">{{ material.label }}</p>
                  </div>
                </div>
              </transition-group>
            </draggable>
          </div>
        </hite-collapse-item>
        <hite-collapse-item name="basic">
          <template slot="title">
            <svg-icon
              icon-class="designer-basic"
              class-name="designer-basic"
              style="width: 20px; height: 20px; margin-right: 4px;"
            />
            <span style="margin-left: 4px; margin-right: 8px;">基础控件</span>
          </template>
          <div class="components-wrapper clearfix">
            <draggable :clone="clone" @end="end" v-model="boxes.basic" v-bind="warehouseOptions">
              <transition-group type="transition" :name="'flip-list'" tag="div">
                <div class="components-item" v-for="material in boxes.basic" :key="material.type" :name="material.type">
                  <div class="components-item-inner">
                    <div class="icon">
                      <svg-icon
                        :icon-class="material.icon"
                        class-name="component-icon"
                        style="width: 100%; height: 100%;"
                      />
                    </div>
                    <p class="title">{{ material.label }}</p>
                  </div>
                </div>
              </transition-group>
            </draggable>
          </div>
        </hite-collapse-item>
        <hite-collapse-item name="advanced">
          <template slot="title">
            <svg-icon
              icon-class="designer-advanced"
              class-name="designer-advanced"
              style="width: 20px; height: 20px; margin-right: 4px;"
            />
            <span style="margin-left: 4px; margin-right: 8px;">高级控件</span>
          </template>
          <div class="components-wrapper clearfix">
            <draggable :clone="clone" @end="end" v-model="boxes.advanced" v-bind="warehouseOptions">
              <transition-group type="transition" :name="'flip-list'" tag="div">
                <div class="components-item" v-for="material in boxes.advanced" :key="material.type" :name="material.type">
                  <div class="components-item-inner">
                    <div class="icon">
                      <svg-icon
                        :icon-class="material.icon"
                        class-name="component-icon"
                        style="width: 100%; height: 100%;"
                      />
                    </div>
                    <p class="title">{{ material.label }}</p>
                  </div>
                </div>
              </transition-group>
            </draggable>
          </div>
        </hite-collapse-item>
      </hite-collapse>
    </div>
    <el-container class="main-context">
      <el-header></el-header>
      <el-main style="overflow-x: hidden; padding:0px;">
        <draggable v-model="form.elements" v-bind="designerOptions" @choose="onChoose" style="height: 100%;">
          <transition-group type="transition" :name="'flip-list'" tag="el-row"
            style="padding:4px; height: 100%;">
            <template v-for="(element, index) in form.elements">
              <drag-pad :element="element" :form="form" @select="onSelect"
                @delete="() => { onDelete(index); }" :key="'design_ele' + index">
              </drag-pad>
            </template>
          </transition-group>
        </draggable>
      </el-main>
    </el-container>
    <el-card class="right-side" shadow="never">
      <template slot="header">
        <span class="header-title">{{selectElement != null? elementLabel + ' - 设置': '页面设置'}}</span>
        <hite-button v-if="selectElement != null" style="float: right; height: 40px; line-height: 40px; padding: 0 8px;" type="text" @click="toFormSetting">返回</hite-button>
      </template>
      <template>
        <setting v-if="selectElement != null" v-model="selectElement" :meta-class="form.dataSource.name" :meta-template="form.category" :form="form">
        </setting>
        <form-setting v-else v-model="form"></form-setting>
      </template>
    </el-card>

  </div>
</template>

<script src="./designer.js"></script>
<style lang="scss">
  .form-designer {
    display: grid;
    grid-template-columns: 240px auto 550px;
    .left-side {
      border-right: 1px solid #3D4355;
      .hite-collapse {
        .hite-collapse-item {
          border-radius: 0;
          border: 0 none;
          margin-top: 0;
          border-bottom: 1px solid #3C4253;
          .hite-collapse-item__header {
            padding-left: 0;
            height: 40px;
            border-radius: 0;
            justify-content: center;
            background: #313541;
            &::before {
              width: 0;
              height: 0;
              display: none;
            }
          }
          .hite-collapse-item__arrow {
            margin: 0;
          }
          .hite-collapse-item__wrap {
            background: #313541;
            border-radius: 0;
            .hite-collapse-item__content {
              padding: 0;
            }
          }
        }
      }
      .components-wrapper {
        padding: 12px 16px;
        .components-item {
          width: 50%;
          float: left;
          padding: 4px;
        }
        .components-item-inner {
          display: inline-block;
          width: 100%;
          height: 56px;
          background: var(--el-collapse-item__header-bg);
          border-radius: 4px 4px 4px 4px;
          padding-top: 8px;
          padding-bottom: 2px;
          font-size: 14px;
          line-height: 32px;
          font-weight: 400;
          text-align: center;
          cursor: pointer;
          .icon {
            width: 70px;
            height: 20px;
            line-height: 20px;
            margin: 0 auto;
          }
          .title {
            font-size: 14px;
            height: 26px;
            line-height: 22px;
            font-weight: 400;
            color: var(--basic-font-color);
            margin: 0;
            padding-top: 2px;
            padding-bottom: 2px;
          }
        }
      }
    }
    .main-context {
      position: relative;
      padding: 1px;
      &::before {
        content: '';
        width: 100%;
        height: 40px;
        position: absolute;
        left: 0;
        top: 0;
        background: var(--dashboard-action-box-bg);
        box-shadow: 0px 4px 4px 0px rgba(0,0,0,0.08);
      }
    }
    .right-side {
      border: 0;
      border-radius: 0;
      border-left: 1px solid var(--dashboard-widget-item-border);
      background: var(--dashboard-action-box-bg);
      .el-card__header {
        height: 40px;
        padding: 0;
        line-height: 40px;
        text-align: center;
        background: var(--header-row-class-name-bg);
        font-size: 14px;
        font-weight: 600;
        color: var(--basic-font-color);
        border: 0 none;
        .header-title {
          line-height: 40px;
        }
      }
      .el-card__body {
        padding: 0;
      }
    }
  }
</style>
