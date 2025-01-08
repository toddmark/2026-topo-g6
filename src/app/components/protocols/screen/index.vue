<template>
  <div
    style="
      background-color: #21242c;
      height: 250px;
      width: 100%;
      overflow: auto;
      border-radius: 4px;
      padding: 16px;
    "
  >
    <span
      style="
        overflow-wrap: break-word;
        color: rgba(255, 255, 255, 1);
        font-size: 14px;
        font-family: PingFang SC-Regular;
        font-weight: NaN;
        text-align: left;
        line-height: 22px;
      "
      v-html="html"
    ></span>
    <hite-static-table
      v-if="showTable"
      :config="tableConfig"
      :value="tablePage"
    ></hite-static-table>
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
                return { label: item, name: item };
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

<style lang="scss"></style>
