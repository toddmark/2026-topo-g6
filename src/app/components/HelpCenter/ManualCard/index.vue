<template>
  <div class="manual-card">
    <div class="title" v-html="data.title" />
    <div class="manual-card-list">
      <div
        class="manual-card-item"
        v-for="child in data.children"
        :key="child.title + child.index"
        @click="(e) => handleManualCardClick({ e, child })"
      >
        <div class="manual-card-item-inner">
          <div class="subtitle" v-if="child.title" v-html="child.title" />
          <div v-if="child.tags" class="tags-wrapper">
            <svg-icon icon-class="kb-label" style="width: 14px; height: 14px" />
            <div class="tags" v-html="child.colorfulTags" :title="child.tags" />
          </div>
          <div class="content" v-html="child.content" :title="child.content" />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    data: {
      type: Object,
      default: () => ({}),
    },
  },
  methods: {
    handleManualCardClick(info) {
      const { e, child: data } = info;
      this.$emit("select-card", { e, data });
    },
  },
};
</script>
<style lang="scss" scoped>
.manual-card {
  color: var(--basic-font-color);

  .title {
    height: 22px;
    font-size: 14px;
    font-weight: 600;
    line-height: 22px;
  }

  .manual-card-list {
    .manual-card-item {
      margin-top: 8px;
      padding: 10px;
      background: var(--input-bg-color);
      box-shadow: 0px 2px 6px 0px rgba(0, 0, 0, 0.1);
      border-radius: 4px;
      opacity: 1;
      cursor: pointer;

      &:first-child {
        margin-top: 4px;
      }

      .manual-card-item-inner {
        margin-top: -4px;
      }

      .subtitle {
        height: 22px;
        font-size: 14px;
        font-weight: 600;
        line-height: 22px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 4px;
      }

      .tags-wrapper {
        display: flex;
        align-items: center;
        margin-top: 4px;
        .tags {
          font-size: 14px;
          line-height: 22px;
          margin-left: 4px;
          flex: 1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }

      .content {
        font-size: 14px;
        font-weight: 400;
        line-height: 22px;
        margin-top: 4px;
        word-break: break-all;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
    }
  }
}
</style>
