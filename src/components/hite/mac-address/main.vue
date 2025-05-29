<template>
  <div v-if="readonly" class="hite-mac-address-readonly">
    <hite-input :value="value" ref="readOnlyInput" readonly />
  </div>
  <div
    v-else
    :class="[
      active ? 'active' : '',
      disabledState ? 'disabled' : '',
      'hite-mac-address__input',
    ]"
  >
    <template v-for="(item, index) of address">
      <input
        ref="inputs"
        :readonly="readonlys[index]"
        :disabled="disabledState"
        v-model="item.value"
        type="text"
        @select="(event) => select({ value: item, index, event })"
        @focus="(event) => focus({ index, event })"
        @input="(event) => inputEvent({ item, index, event })"
        @change="change"
        @blur="(event) => blur({ item, index, event })"
        @keyup="(event) => keyup({ item, index, event })"
        @keydown="(event) => keydown({ item, index, event })"
        @paste="(event) => paste({ item, index, event })"
        tabindex="1"
      />
      <template v-if="index < address.length - 1">
        <div class="dot">{{ dotSign }}</div>
      </template>
    </template>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.hite-mac-address-readonly {
  height: 32px;
}
.hite-mac-address__input {
  position: relative;
  height: 32px;
  width: 100%;
  color: var(--text-color);
  border-radius: 6px;
  background: var(--input-bg-color);
  border: 1px solid var(--basic-border-color);
  font-size: 14px;
  display: flex;
  align-items: center;
  white-space: nowrap;
  background-image: none;
  user-select: auto;
  transition: border 0.3s;
  outline: 0;
  box-sizing: border-box;
  padding: 0 6px;
  margin: 0;
  overflow: auto;
  &:hover,
  &.active {
    border-color: var(--input__inner-hover-border);
  }
  .dot {
    width: 4px;
    text-align: center;
    user-select: none;
    line-height: 30px;
  }

  input {
    height: calc(32px - 2px);
  }

  & > input {
    font-size: 14px;
    border: none;
    text-align: center;
    outline: 0;
    background: 0 0;
    color: var(--text-color);
    width: 32px;
    flex: 1;
    padding: 0;
  }
}
</style>
