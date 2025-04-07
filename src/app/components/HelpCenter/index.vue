<template>
  <div class="help-center">
    <hite-form
      class="help-center-form"
      ref="form"
      :model="form"
      label-width="0"
      @submit.native.prevent
    >
      <hite-row :span="24">
        <hite-col :span="24">
          <hite-form-item prop="word" key="word">
            <hite-input
              ref="wordInput"
              class="word"
              v-model="form.word"
              placeholder="关键字查询"
              @keyup.enter.native="debounceUtil.call(search)"
            >
              <div
                class="search-wrapper"
                slot="suffix"
                @click="debounceUtil.call(search)"
              >
                <i v-if="isSearchBtnLoading" class="el-icon-loading"> </i>
                <i
                  v-else
                  class="search-icon iconfont"
                  :style="
                    $$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'
                  "
                  >&#xe683;</i
                >
              </div>
            </hite-input>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </hite-form>
    <el-tabs
      v-model="selectedCategory"
      v-loading="ifLoading"
      @tab-click="handleTabClick"
    >
      <el-tab-pane
        v-for="category in categoryList"
        :key="category.value"
        :name="category.value"
      >
        <span class="label__customize" slot="label">{{ category.label }}</span>
        <div class="help-center-content">
          <template v-if="category.list.length">
            <div class="cards">
              <div class="card" v-for="item in category.list" :key="item.title">
                <ManualCard :data="item" v-on="$listeners" />
              </div>
            </div>
          </template>
          <template v-else>
            <div v-if="isSearched" class="empty">暂无相关知识</div>
            <div v-else class="placeholder"></div>
          </template>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.help-center {
  .help-center-form {
    margin-left: 24px;
    margin-right: 36px;
    .search-wrapper {
      .search-icon {
        width: 14px;
        height: 14px;
        opacity: 0.6;
        filter: alpha(opacity=60);
      }
    }
  }

  .word {
    width: 400px;
    margin-top: 5px;
    cursor: pointer;
  }

  .help-center-content {
    padding: 0 32px 0 24px;
    border-top: 12px solid transparent;
    border-bottom: 12px solid transparent;
    max-height: 500px;
    overflow-y: auto;
  }

  .cards {
    padding-bottom: 8px;

    .card {
      margin-top: 16px;
      padding-top: 8px;
      border-top: 1px solid var(--el-dialog__header-border-bottom);

      &:first-child {
        padding-top: 0;
        margin-top: 0;
        border-top: none;
      }
    }
  }

  .empty {
    padding-top: 12px;
    padding-bottom: 8px;
    text-align: center;
    color: var(--el-radio-button__inner-color);
    font-size: 14px;
  }

  .placeholder {
    padding-bottom: 36px;
  }

  ::v-deep {
    .el-tabs.el-tabs--top {
      margin-top: 5px;

      .el-tabs__header {
        margin: 0 32px 0 24px;

        .el-tabs__nav-next,
        .el-tabs__nav-prev {
          line-height: 36px;
        }

        .el-tabs__item {
          height: 36px;
          line-height: 36px;
          padding: 0;

          .label__customize {
            display: inline-block;
            padding: 0 14px;
          }
        }
      }
    }

    .el-input .el-input__inner {
      line-height: 32px;
      padding-right: 20px;
    }
  }
}
</style>
