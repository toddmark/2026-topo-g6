<template>
  <div class="screen" :class="{ 'screen-with-table': showTable }">
    <span class="html" v-html="html"></span>
    <div class="screen-table-container">
      <hite-static-table
        v-if="showTable"
        :config="tableConfig"
        :value="tablePage"
        class="dark-theme-screen"
      ></hite-static-table>
    </div>
    <div id="message_end" style="height: 1px"></div>
  </div>
</template>

<script>
export default {
  props: {
    showTable: {
      type: Boolean,
      default: false,
    },
    messages: {
      type: Array,
    },
  },
  data() {
    return {
      html: "",
      tablePage: [],
      tableConfig: {
        selectMode: false,
        propHeight: "100%",
        columns: [
          {
            label: "id",
            name: "id",
          },
        ],
      },
    };
  },
  watch: {
    messages: {
      handler(val) {
        if (val != null && val.length > 0) {
          let html = "";
          for (let line of val) {
            if (typeof line === "string") {
              html = html + "<span>" + line + "</span><br/>";
            } else if (typeof line === "object" && line.columnList.length > 0) {
              this.tableConfig.columns = line.columnList.map((item) => {
                return { label: item, name: item, width: 120 };
              });
              this.tablePage = line.dataList;
            }
          }
          this.html = html;
        }
        this.$nextTick(() => {
          var end = document.getElementById("message_end");
          end.scrollIntoView();
        });
      },
      immediate: true,
    },
  },
  created() {},
  computed: {},
};
</script>

<style lang="scss">
// !special style
.dark-theme-screen {
  .hite-placeholder {
    color: #fff;
  }
  .hite-placeholder-value, .hite-placeholder-text {
    color: #fff !important;
  }
  &.static-table-container {
    height: fit-content;
  }
  &.static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .headerCellClassName
    .cell {
    background: #414654;
    color: #fff;
  }
  &.static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .cellClassName {
    background: #414654;
  }
  &.static-table-container
    > .table-wrapper
    > .static-table-wrapper:not(.no-hover)
    > .el-table__body-wrapper
    > .el-table__body
    > tbody
    > tr:not(.current-row):hover
    > td:not(.el-table__expanded-cell) {
    background: #414654;
    opacity: 0.8;
    cursor: pointer;
  }
}
</style>

<style lang="scss" scoped>
.screen {
  background-color: #21242c;
  height: 250px;
  width: 100%;
  overflow: auto;
  border-radius: 4px;
  padding: 16px;
  .html {
    overflow-wrap: break-word;
    color: rgba(255, 255, 255, 1);
    font-size: 14px;
    font-family: PingFang SC-Regular;
    text-align: left;
    line-height: 22px;
  }
  .screen-table-container {
    flex: 1;
    overflow: hidden;
    ::v-deep {
      .static-table-container {
        height: 100%;
      }
    }
  }
  &.screen-with-table {
    height: 450px;
    display: flex;
    flex-direction: column;
    .html {
      max-height: 50%;
      overflow: auto;
    }
    .static-table-container {
      padding-top: 5px;
    }
  }
}
</style>
