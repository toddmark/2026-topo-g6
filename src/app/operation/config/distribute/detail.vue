<template>
  <div style="height: 100%">
    <compare :id="$route.params.id">
      <template slot="prev-btns">
        <hite-button key="back" @click="goback">返回</hite-button>
      </template>
    </compare>

    <MonacoDiffShot
      v-if="ifShowDiffShot"
      ref="monacoDiffShot"
      :sourceContent="shotData.leftInfo.content"
      :targetContent="shotData.rightInfo.content"
      :sourceTitle="shotData.leftInfo.label"
      :targetTitle="shotData.rightInfo.label"
      :fileName="shotData.fileName"
      @expored="diffShotExpored"
    />
  </div>
</template>
<script src="./detail.js"></script>
<style lang="scss" scoped></style>
