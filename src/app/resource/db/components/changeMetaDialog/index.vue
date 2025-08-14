<template>
  <div v-if="visible">
    <single-meta-dialog
      v-if="single"
      :visible="visible"
      :resource="list[0]"
      :childFilter="childFilter"
      :ignore="ignore"
      v-on="$listeners"
    />
    <multi-meta-dialog
      v-else-if="multiple"
      :visible="visible"
      :list="list"
      :childFilter="childFilter"
      :ignore="ignore"
      v-on="$listeners"
    />
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
