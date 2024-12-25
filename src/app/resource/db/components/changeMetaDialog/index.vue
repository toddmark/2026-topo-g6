<template>
  <div v-if="visible">
    <single-meta-dialog
      v-if="single"
      :visible="visible"
      :resource="list[0]"
      v-on="$listeners"
    />
    <multi-meta-dialog
      v-else-if="multiple"
      :visible="visible"
      :list="list"
      v-on="$listeners"
    />
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
