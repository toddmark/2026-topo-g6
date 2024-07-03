<template>
  <main class="fishbone-box">
    <div class="fishbone">
      <svg-icon
        :icon-class="
          $$theme == 'dark'
            ? 'fishbone-body-dark'
            : 'fishbone-body-light'
        "
        style="width: 1241px; height: 353px"
      />
      <svg-icon
        v-if="hasMenu.ifHasKbManagementMenu"
        v-permission="[`knowledge:content:add`]"
        :icon-class="
          $$theme == 'dark'
            ? 'fishbone-add-kb-dark'
            : 'fishbone-add-kb-light'
        "
        class="fishbone-add-kb"
        title="新增知识"
        style="width: 40px; height: 40px"
        @click="openAddKbDialog"
      />
      <svg-icon
        v-if="hasMenu.ifHasKnowledgeMenu"
        :icon-class="
          $$theme == 'dark'
            ? 'fishbone-kb-search-dark'
            : 'fishbone-kb-search-light'
        "
        class="fishbone-kb-search"
        title="知识查询"
        style="width: 52px; height: 52px"
        @click="openSearchKbDialog"
      />

      <a
        @click="
          $toPage({
            name: 'alarmHistoryPage',
            params: {
              resourceId: form.resourceId != null? form.resourceId: -1,
              detectorId: form.detectorId != null? form.detectorId: -1,
            },
            query: {
              alarmType: form.alarmType,
              source: 'alarmDetail',
              isOffAlarm: form.detectorExpression && form.detectorExpression.isOffAlarm? true: false,
              resourceIp: form.resourceIp
             },
          })
        "
        style="color: #39adff"
        class="to-more-page"
        v-if="showMore"
      >
        更多
      </a>

      <template v-for="(item, index) in fishboneData">
        <div
          class="fishbone-data-item fishbone-data-item-top"
          :style="'left: ' + item.left + 'px'"
          :key="item.id"
          v-if="index % 2 == 0"
        >
          <div class="fishbone-data-item-text">
            <div class="fishbone-data-item-text-icon">
              <svg-icon
                :icon-class="
                  $$theme == 'dark'
                    ? 'fishbone-text-dark'
                    : 'fishbone-text-light'
                "
                class="fishbone-text"
                style="width: 194px; height: 36px"
              />
            </div>
            <div
              :class="[
                'fishbone-data-item-text-content',
                { current: item.isCurrent },
              ]"
              @click="goDetail(item)"
            >
              {{ formatterTime(item.alarmTime) }}
            </div>
          </div>
          <div class="fishbone-data-item-line">
            <svg-icon
              icon-class="fishbone-line-top"
              class="fishbone-line-top"
              style="width: 38px; height: 67px"
            />
            <div
              class="fishbone-line-unrecover-div"
              v-if="item.alarmStatus == 'ALARM'"
            >
              <svg-icon
                icon-class="fishbone-line-unrecover"
                class="fishbone-line-unrecover"
                style="width: 20px; height: 20px"
              />
            </div>
          </div>
        </div>
        <div
          class="fishbone-data-item fishbone-data-item-bottom"
          :style="'left: ' + item.left + 'px'"
          :key="item.id"
          v-else
        >
          <div class="fishbone-data-item-line">
            <svg-icon
              icon-class="fishbone-line-bottom"
              class="fishbone-line-bottom"
              style="width: 37px; height: 67px"
            />
            <div
              class="fishbone-line-unrecover-div"
              v-if="item.alarmStatus == 'ALARM'"
            >
              <svg-icon
                icon-class="fishbone-line-unrecover"
                class="fishbone-line-unrecover"
                style="width: 20px; height: 20px"
              />
            </div>
          </div>
          <div class="fishbone-data-item-text">
            <div class="fishbone-data-item-text-icon">
              <svg-icon
                :icon-class="
                  $$theme == 'dark'
                    ? 'fishbone-text-dark'
                    : 'fishbone-text-light'
                "
                class="fishbone-text"
                style="width: 194px; height: 36px"
              />
            </div>
            <div
              :class="[
                'fishbone-data-item-text-content',
                { current: item.isCurrent },
              ]"
              @click="goDetail(item)"
            >
              {{ formatterTime(item.alarmTime) }}
            </div>
          </div>
        </div>
      </template>
      <div class="more-symbol-wrapper" v-if="showEllipsis">
        <div class="more-symbol"></div>
        <div class="more-symbol"></div>
        <div class="more-symbol"></div>
      </div>
    </div>
  </main>
</template>
<script>
  import utils from '@/utils/utils.js'
  import { getObject, getArray } from "@/utils/index";
  import { levelOrderTraversal } from "@/utils/tree";

  export default {
    props: {
      fishboneData: {
        type: Array,
        default: []
      },
      showMore: {
        type: Boolean,
        default: false
      },
      showEllipsis: {
        type: Boolean,
        default: false
      },
    },
    inject: ['formData', 'onOpenAddKbDialog', 'onOpenSearchKbDialog'],
    computed: {
      form() {
        return this.formData()
      },
      hasMenu() {
        const menus = getObject(this.$store.state.menus);
        const data = getArray(menus.data);
        let ifHasKnowledgeMenu = false;
        let ifHasKbManagementMenu = false;

        levelOrderTraversal({
          root: data,
          cb: ({ node }) => {
            ifHasKnowledgeMenu = ifHasKnowledgeMenu || node.name === "knowledge";
            ifHasKbManagementMenu =
              ifHasKbManagementMenu || node.name === "kbManagement";
          },
        });

        return { ifHasKnowledgeMenu, ifHasKbManagementMenu };
      },
    },
    methods: {
      openAddKbDialog() {
        this.onOpenAddKbDialog()
      },
      openSearchKbDialog() {
        this.onOpenSearchKbDialog()
      },
      goDetail(item) {
        if (item.isCurrent) {
          return
        }
        this.$toPage({
          name: 'alarmDetail',
          params: {
            id: item.id
          }
        })
      },
      formatterTime(time) {
        if (!time) {
          return ''
        }
        return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
      },
    }
  }
</script>
