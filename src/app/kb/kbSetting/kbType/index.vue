<template>
  <div class="container kbType-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键字查询"
            v-model="filterText"
            class="search-input"
          >
            <div class="search-suffix" slot="suffix">
              <i
                class="iconfont"
                style="
                  width: 14px;
                  height: 14px;
                  opacity: 0.6;
                  filter: alpha(opacity=60);
                "
                :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'"
                >&#xe683;</i
              >
            </div>
          </hite-input>
          <div
            class="btn-wrapper"
            title="新增"
            key="add"
            @click="addRootNode"
          >
            <i
              class="iconfont"
              style="width: 16px; height: 16px"
              :style="$$theme == 'dark' ? 'color: #C7D0E5' : 'color: #39ADFF'"
              >&#xe623;</i
            >
          </div>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree
            class="filter-tree"
            node-key="id"
            use-expanded-cache
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            :draggable="false"
            :filter-node-method="
              (value, data, node) =>
                this.$filterNode(value, data, node, defaultProps.label)
            "
            :render-content="renderContent"
            @node-click="beforeGetNodeInfo"
            ref="tree"
          >
          </hite-tree>
        </div>
      </div>
      <div v-if="showContent" class="rightsideCollapseBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="btns-wrapper">
            <hite-button
              :loading="editLoading"
              @click="save"
              :disabled="!unsave"
              >保存</hite-button
            >
          </div>
          <hite-form
            :model="editForm"
            :rules="rules"
            label-position="right"
            label-width="120px"
            ref="editForm"
            class="content-form"
          >
            <hite-collapse>
              <hite-collapse-item title="基本信息" name="1">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="分类名称" prop="label">
                        <hite-input
                          v-model="editForm.label"
                          :maxlength="50"
                          placeholder="请输入"
                        ></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="标记" prop="flag">
                        <hite-select
                          v-model="editForm.flag"
                          enum="system_flag"
                          disabled
                        ></hite-select>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="24">
                      <hite-form-item label="描述">
                        <hite-input
                          type="textarea"
                          :rows="2"
                          placeholder="请输入"
                          v-model="editForm.description"
                          v-hite-filter-emoji
                          :maxlength="500"
                        >
                        </hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                </main>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>

    <!-- 新增时提示必填项 -->
    <hite-dialog
      title="知识分类"
      :visible.sync="dialogAddVisible"
      width="30%"
      @close="cancelDialogAdd"
    >
      <hite-form
        :model="addForm"
        :rules="rules"
        label-position="right"
        label-width="120px"
        ref="addForm"
        class="dialog-form"
      >
        <hite-form-item label="分类名称" prop="label">
          <hite-input
            v-model="addForm.label"
            :maxlength="50"
            placeholder="请输入"
          ></hite-input>
        </hite-form-item>
        <!-- <hite-form-item label="标记" prop="flag">
            <hite-select v-model="addForm.flag" enum="system_flag" disabled></hite-select>
        </hite-form-item>
        <hite-form-item label="描述" prop="description">
          <hite-input type="textarea" :rows="2" v-model="addForm.description" :maxlength="500"
            placeholder="请输入"></hite-input>
        </hite-form-item> -->
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="cancelDialogAdd">取消</hite-button>
        <hite-button @click="saveDialogAdd" :loading="addLoading"
          >保存</hite-button
        >
      </div>
    </hite-dialog>
    <hite-beeper
      type="websocket"
      topics="knowledge_category_change"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.kbType-container {
  .search-wrapper {
    display: flex;
    align-items: center;
    margin-bottom: 8px;

    .search-input {
      flex-grow: 1;
      width: 0;
    }

    .btn-wrapper {
      width: 32px;
      height: 32px;
      text-align: center;
      line-height: 32px;
      border: 1px solid var(--basic-border-color);
      background: rgba(199, 208, 229, 0.1);
      border-radius: 4px 4px 4px 4px;
      margin-left: 8px;
      cursor: pointer;
      &.disabled {
        opacity: 0.6;
        cursor: not-allowed;
        .iconfont {
          opacity: 0.6;
        }
      }
    }

    .btn-wrapper--save {
      .el-loading-spinner {
        top: 0;
        margin-top: 0;

        .circular {
          width: 14px;
          height: 14px;
        }
      }
    }
  }

  .left-flexible-wrapper {
    .filter-tree {
      background-color: transparent;
    }
  }

  .text {
    font-size: 14px;
  }

  .item {
    margin-bottom: 18px;
  }

  .box-card {
    width: 100px;
  }

  ::v-deep {
    .el-tree-node__content {
      width: 100%;
    }
  }
}

.dialog-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>

<style lang="scss" scoped>
::v-deep {
  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    overflow: hidden;

    .label-icon {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .node-btns {
      display: none;
      align-items: center;
    }

    &:hover {
      .node-btns {
        display: flex;
      }
    }
  }
}
</style>
