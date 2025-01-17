<template>
  <div v-if="readonly" class="hite-ip-address-readonly">
    <hite-input :value="value" ref="readOnlyInput" readonly />
  </div>
  <div v-else class="hite-ip-address">
    <ul
      :class="[
        active ? 'active' : '',
        disabledState ? 'disabled' : '',
        'hite-ip-address__input',
      ]"
    >
      <li v-for="(item, index) of address" :key="index">
        <input
          ref="inputs"
          :readonly="readonly"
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
          <span class="dot">.</span>
        </template>
      </li>
    </ul>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.hite-ip-address-readonly {
  height: 32px;
}
.hite-ip-address {
  height: 32px;
  width: 100%;
  outline: 0;
  display: inline-table;
  text-align: left;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
}
.hite-ip-address__input {
  position: relative;
  width: 100%;
  color: #191919;
  border-radius: 6px;
  background: var(--input-bg-color);
  border: 1px solid var(--basic-border-color);
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  background-image: none;
  user-select: auto;
  transition: border 0.3s;
  outline: 0;
  box-sizing: border-box;
  padding: 0 6px;
  margin: 0;
  &:hover,
  &.active {
    border-color: var(--input__inner-hover-border);
  }
  li {
    flex: 1;
    margin: 0;
    overflow: hidden;
    display: inline-flex;
    align-items: center;

    .dot {
      width: 4px;
      user-select: none;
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
      color: #191919;
      width: 32px;
      flex: 1;
      padding: 0;
    }
  }
}
</style>
