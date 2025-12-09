import platformService from "@/api/systemSetting/platform/platformService";
import orgService from '@/api/systemSetting/org/orgService'
import { isLowResolution, tryParse } from "@/utils/index";
import Cookies from 'js-cookie';
import { setDetectAudioFlag, setDetectNoticeFlag } from "@/utils/checkAutoplaySupport";
import { queryNtpClient, getLockDuration } from "../utils/app/request";
import { getDetectAudioDialogConfig, getDetectNoticeDialogConfig } from "../utils/config";


const state = {
  sidebar: {
    opened: Cookies.get('sidebarStatus') ? !!+Cookies.get('sidebarStatus') : true,
    withoutAnimation: false
  },
  device: 'desktop',
  size: Cookies.get('size') || 'medium',
  showDialog: false,
  theme: window.localStorage.getItem('theme') || 'light',
  config: null,
  // 右上角搜索dialog
  showHelpCenterDialog: false,
  // 浏览器声音弹窗
  detectAudioDialogConfig: getDetectAudioDialogConfig(),
  // 通知弹窗
  detectNoticeDialogConfig: getDetectNoticeDialogConfig(),
  // 右上角搜索关键字
  keywordInUserbar: "",
  // 是否在初始时自动搜索
  searchOnFirstTime: false,
  dialog: 0,
  // 是否低分辨率
  lowResolution: isLowResolution(),
  // 低分辨率时的缩放比例
  zoom: 0.75,
  // 登录页面标题
  loginName: "",
  // 系统名称
  systemName: "",
  // 系统logo
  systemLogo: "",
  // 浏览器标题
  systemTitle: "",
  // 浏览器logo
  systemFavicon: "",
  // 版权名称
  systemAuthorization: "",
  // 系统时间
  systemTime: void 0,
  // 当前所用ntp服务地址
  activeNtpServer: null,
  // 上次同步时间
  lastSyncTime: void 0,
  // 是否支持音频自动播放
  supportAutoplayAudio: false,
  // 是否锁屏
  showLock: localStorage.getItem('isLocked') === '1', // '1'锁定，'0'不锁定
  // 锁屏间隔时间，0表示不锁屏
  lockDuration: 0,
  // 是否点击过已确认告警
  alarmConfirmed: false,
  // 是否在iframe中
  isInIframe: window.self !== window.top,
  // 当系统被嵌入iframe时，是否将跳转链接发送给父窗口，默认发送
  bubble: true,
  // 是否显示登录页
  loginPageShowing: true,
  // 是否关闭告警提示
  alarmAudioSwitch: false,
}

const mutations = {
  TOGGLE_SIDEBAR: state => {
    state.sidebar.opened = !state.sidebar.opened
    state.sidebar.withoutAnimation = false
    if (state.sidebar.opened) {
      Cookies.set('sidebarStatus', 1)
    } else {
      Cookies.set('sidebarStatus', 0)
    }
  },
  CLOSE_SIDEBAR: (state, withoutAnimation) => {
    Cookies.set('sidebarStatus', 0)
    state.sidebar.opened = false
    state.sidebar.withoutAnimation = withoutAnimation
  },
  TOGGLE_DEVICE: (state, device) => {
    state.device = device
  },
  SET_ALARM_AUDIO_SWITCH: (state, alarmAudioSwitch) => {
    state.alarmAudioSwitch = alarmAudioSwitch;
  },
  SET_SIZE: (state, size) => {
    state.size = size
    Cookies.set('size', size)
  },
  SET_THEME: (state, theme) => {
    state.theme = theme;
  },
  SET_CONFIG: (state, config) => {
    state.config = config;
  },
  SET_DIALOG: (state, dialog) => {
    if(dialog){
      state.dialog ++ ;
    }else{
      if (state.dialog > 0) {
        state.dialog -- ;
      }
    }
  },
  RESET_DIALOG: (state) => {
    state.dialog = 0;
  },
  SET_BUBBLE: (state, bubble) => {
    state.bubble = bubble;
  },
  SET_SUPPORT_AUTOPLAY_AUDIO: (state, supportAutoplayAudio) => {
    state.supportAutoplayAudio = supportAutoplayAudio;
  },
  SET_SYSTEM_INFO: (state, systemInfo) => {
    const {loginName, systemName, systemLogo, systemTitle, systemFavicon, systemAuthorization } = systemInfo;
    state.loginName = loginName;
    state.systemName = systemName;
    state.systemLogo = systemLogo;
    state.systemTitle = systemTitle;
    state.systemFavicon = systemFavicon;
    state.systemAuthorization = systemAuthorization;

    document.querySelector("#hite-sw-title").innerHTML = systemTitle;

    const faviconDom = document.querySelector("link[rel='shortcut icon']");

    if (systemFavicon) {
      faviconDom.href = $getUrlByCode(systemFavicon);
    } else {
      // add ts to refresh favicon to empty
      faviconDom.href = `/favicon_empty.ico?ts=${Date.now()}`;
    }
  },
  SET_SYSTEM_TIME: (state, data) => {
    const { dateTime, activeNtpServer, lastSyncTime } = data;
    state.systemTime = dateTime;
    state.activeNtpServer = activeNtpServer;
    state.lastSyncTime = lastSyncTime;
  },
  SET_SHOW_HELP_CENTER_DIALOG: (state, showHelpCenterDialog) => {
    state.showHelpCenterDialog = showHelpCenterDialog;
  },
  SET_DETECT_AUDIO_DIALOG_CONFIG: (state, detectAudioDialogConfig) => {
    state.detectAudioDialogConfig = detectAudioDialogConfig;
  },
  SET_DETECT_NOTICE_DIALOG_CONFIG: (state, detectNoticeDialogConfig) => {
    state.detectNoticeDialogConfig = detectNoticeDialogConfig;
  },
  SET_KEYWORD_IN_USERBAR: (state, keywordInUserbar) => {
    state.keywordInUserbar = keywordInUserbar;
  },
  SET_SHOW_LOCK: (state, showLock) => {
    state.showLock = showLock;
    localStorage.setItem('isLocked', showLock ? "1" : "0");
  },
  SET_LOCK_DURANTION: (state, lockDuration) => {
    state.lockDuration = lockDuration;
  },
  SET_SEARCH_ON_FIRST_TIME: (state, bool) => {
    state.searchOnFirstTime = bool;
  },
  SET_ALARM_CONFIRMED: (state, alarmConfirmed) => {
    state.alarmConfirmed = alarmConfirmed;
  },
  SET_LOGIN_PAGE_SHOWING: (state, loginPageShowing) => {
    state.loginPageShowing = loginPageShowing;
  },
}

const actions = {
  toggleSideBar({ commit }) {
    commit('TOGGLE_SIDEBAR')
  },
  closeSideBar({ commit }, { withoutAnimation }) {
    commit('CLOSE_SIDEBAR', withoutAnimation)
  },
  toggleDevice({ commit }, device) {
    commit('TOGGLE_DEVICE', device)
  },
  openAlarmAudioSwitch({ commit }) {
    commit("SET_ALARM_AUDIO_SWITCH", true);
  },
  closeAlarmAudioSwitch({ commit }) {
    commit("SET_ALARM_AUDIO_SWITCH", false);
  },
  setSize({ commit }, size) {
    commit('SET_SIZE', size)
  },
  setTheme({ commit }, theme) {
    commit('SET_THEME', theme)
  },
  setConfig({ commit }, config) {
    commit('SET_CONFIG', config);
  },
  setDialog({ commit }, dialog) {
    commit('SET_DIALOG', dialog)
  },
  resetDialog({ commit }) {
    commit('RESET_DIALOG')
  },
  setBubble({ commit }, bubble) {
    bubble = bubble !== "false"
    commit('SET_BUBBLE', bubble);
  },
  setSupportAutoplayAudio({ commit }, supportAutoplayAudio) {
    commit('SET_SUPPORT_AUTOPLAY_AUDIO', supportAutoplayAudio);
  },
  // get system info, 获取系统名称、系统logo、浏览器title、浏览器logo
  getSystemInfo({ commit, state, dispatch }) {
    const defaultSystemInfo = {
      // 系统名称
      systemName: "海得工业网管",
      // 系统logo
      systemLogo: "",
      // 浏览器标题
      systemTitle: "工业网管",
      // 浏览器logo
      systemFavicon: "",
      // 版权名称
      systemAuthorization: "Copyright © 2023-2033 上海海得控制系统股份有限公司 All Rights Reserved.",
    };
    return new Promise((resolve, reject) => {
      orgService.getPlatformInfo().then(response => {
      // platformService.getPlatformInfo().then(response => {
        const { data } = response

        if (!data) {
          commit('SET_SYSTEM_INFO', defaultSystemInfo);
          reject('Get system info failed, please Login again.')
        }

        commit('SET_SYSTEM_INFO', tryParse(data, defaultSystemInfo));

        resolve(data)
      }).catch(error => {
        commit('SET_SYSTEM_INFO', defaultSystemInfo);
        console.log('getSystemInfo error:', error);
        reject(error)
      })
    })
  },
  setSystemTime({ commit }, data) {
    commit("SET_SYSTEM_TIME", data);
  },
  async querySystemTime({ commit }) {
    const { data } = await queryNtpClient();
    const { dateTime, activeNtpServer, lastSyncTime } = data;

    commit("SET_SYSTEM_TIME", { dateTime, activeNtpServer, lastSyncTime });
  },
  openHelpCenterDialog({ commit }) {
    commit('SET_SHOW_HELP_CENTER_DIALOG', true);
  },
  closeHelpCenterDialog({ commit }) {
    commit('SET_SHOW_HELP_CENTER_DIALOG', false);
  },
  openDetectAudioDialog({ commit }, detectAudioDialogConfig) {
    setDetectAudioFlag();
    commit("SET_DETECT_AUDIO_DIALOG_CONFIG", {
      visible: true,
      ...detectAudioDialogConfig,
    });
  },
  closeDetectAudioDialog({ commit, state }) {
    const { resolve } = state.detectAudioDialogConfig;

    commit("SET_DETECT_AUDIO_DIALOG_CONFIG", getDetectAudioDialogConfig());

    typeof resolve === "function" && resolve();
  },
  openDetectNoticeDialog({ commit }, detectNoticeDialogConfig) {
    setDetectNoticeFlag();
    commit("SET_DETECT_NOTICE_DIALOG_CONFIG", {
      visible: true,
      ...detectNoticeDialogConfig,
    });
  },
  closeDetectNoticeDialog({ commit, state }) {
    const { resolve } = state.detectNoticeDialogConfig;

    commit("SET_DETECT_NOTICE_DIALOG_CONFIG", getDetectNoticeDialogConfig());

    typeof resolve === "function" && resolve();
  },
  async requestLockDuration({ commit }) {
    const {
      data: { lockDuration },
    } = await getLockDuration();
    commit("SET_LOCK_DURANTION", lockDuration);
  },
  setKeywordInUserbar({ commit }, keywordInUserbar) {
    commit('SET_KEYWORD_IN_USERBAR', keywordInUserbar);
  },
  clearKeywordInUserbar({ commit }) {
    commit('SET_KEYWORD_IN_USERBAR', "");
  },
  setSearchOnFirstTime({ commit }, bool) {
    commit('SET_SEARCH_ON_FIRST_TIME', bool);
  },
  setAlarmConfirmed({ commit }, confirmed) {
    commit('SET_ALARM_CONFIRMED', confirmed);
  },
  setLoginPageShowing({ commit }, loginPageShowing) {
    commit('SET_LOGIN_PAGE_SHOWING', loginPageShowing);
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
