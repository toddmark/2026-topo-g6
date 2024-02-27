<template>
  <div class="container knowledgeAdd-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button v-if="ifDetailMode" key="edit" permission="knowledge:content:edit" @click="goEdit">编辑</hite-button>
        <hite-button v-if="(ifAddMode || ifEditMode) && ($hasPermission('knowledge:content:add') || $hasPermission('knowledge:content:edit'))" key="save" @click="save" :disabled="ifEditMode && !unsave">保存</hite-button>
        <hite-button v-if="ifEditMode" key="add" permission="knowledge:content:add" @click="goAdd">新增</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" :disabled="ifDetailMode" label-position="right" label-width="120px"
          ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <el-row>
                      <hite-form-item label="知识名称" prop="label">
                        <hite-input v-model="form.label" :maxlength="50" placeholder="请输入"></hite-input>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                  <el-col :span="12">
                    <el-row>
                      <hite-form-item label="标记" prop="flag">
                        <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                  <el-col :span="12">
                    <el-row>
                      <hite-form-item label="知识分类" prop="categoryLabel">
                        <hite-input v-model="categoryLabel" placeholder="" disabled></hite-input>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                  <el-col :span="12">
                    <el-row>
                      <hite-form-item label="标签" prop="tags">
                        <hite-select v-model="form.tags" :options="tagOptions" multiple filterable
                          allow-create default-first-option></hite-select>
                      </hite-form-item>
                    </el-row>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="最近更新时间" prop="idCard">
                      <hite-input v-model="form.updatedTime" placeholder="" disabled></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input type="textarea" :rows="2" v-model="form.description" :maxlength="500"
                        placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="知识信息" name="2" v-loading="tinymceLoading" element-loading-text="加载中">
              <main class="content">
                <el-row>
                  <el-col :span="24">
                    <hite-form-item label="知识" prop="originalContent">
                      <tinymce :height="533" v-model="form.originalContent" @load-finish="tinymceLoading = false"
                        :isReadOnly="ifDetailMode" />
                    </hite-form-item>
                  </el-col>
                </el-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./knowledgeInfo.js">

</script>

<style lang="scss" scoped>
.knowledgeAdd-container {
  .main-collapse-wrapper {
    .main-content {
      .avater-col {
        // position: relative;
      }

      .avater {
        display: flex;
        align-items: center;
      }

      .avater-img {
        width: 80px;
        height: 80px;
        border: 1px solid #495778;
        border-radius: 8px;
        background: #222631;
        display: flex;
        justify-content: center;
        align-items: center;
        position: relative;
        cursor: pointer;

        .img-cover {
          position: absolute;
          top: -10px;
          right: -10px;
          width: 20px;
          height: 20px;
          display: none;
          background: #495778;
          border-radius: 50%;
          cursor: pointer;
          text-align: center;

          .icon-item {
            width: 14px;
            height: 14px;
            vertical-align: 0.105em;
          }
        }

        &:hover {
          border-color: #147BF4;

          .img-cover {
            display: block;
          }
        }
      }

      .avater-sex {
        margin-left: 10px;
        border: 1px solid var(--basic-border-color);
        align-self: flex-end;
        border-radius: 2px 2px 2px 2px;
        padding: 2px;
        line-height: 20px;
        cursor: pointer;
        display: flex;

        .sex-div {
          width: 20px;
          height: 20px;
          vertical-align: middle;
          text-align: center;
          border-radius: 2px 2px 2px 2px;
        }
      }

      .query-icon {
        padding-left: 9px;
        padding-right: 9px;
        width: 32px;
      }
    }
  }
}

.dialog-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>