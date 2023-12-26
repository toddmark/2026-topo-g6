<template>
  <div class="kb-search-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" type="primary" @click="goback">返回</hite-button>
      </div>
      <section class="main-content">
        <div class="title">{{ label }}</div>
        <div class="content" v-html="content"></div>
        <div class="tags" v-if="tags && tags.length">
          <div class="tags-label">标签：</div>
          <div class="tags-list">
            <span class="tags-item" v-for="tag in tags" :key="tag">{{ tag }}</span>
          </div>
        </div>
      </section>
    </section>
  </div>
</template>

<script src="./kbSearchDetail.js">

</script>

<style lang="scss" scoped>
.kb-search-detail {
  height: 100%;

  .main-collapse-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;

    .btns-wrapper {
      padding: 8px 0 0 5px;
    }

    .main-content {
      flex: 1;
      overflow: auto;
      padding: 17px 100px;

      .title {
        line-height: 22px;
        font-size: 20px;
        font-weight: 600;
        color: var(--basic-font-color);
        text-align: center;
      }

      .content {
        margin-top: 20px;
        font-size: 14px;
        font-weight: 400;
        color: var(--knowledge-content-color);
        line-height: 22px;
        word-break: break-all;
      }

      .tags {
        margin-top: 10px;
        border-top: 1px solid var(--basic-border-color);
        padding-top: 10px;

        font-size: 14px;
        font-weight: 400;
        color: var(--knowledge-content-color);
        line-height: 22px;

        .tags-label {
          float: left;
          margin-right: 10px;
        }

        .tags-list {
          overflow: hidden;
          word-break: break-all;

          .tags-item {
            margin-left: 10px;

            &:first-child {
              margin-left: 0;
            }
          }
        }
      }
    }
  }
}</style>