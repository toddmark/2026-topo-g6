import { mapState, mapGetters, mapActions, mapMutations } from "vuex";
import { timeoutPromise } from "@/utils/index";
import IdleLock from "./utils/idleLock";
import { validatePassword } from "./utils/request";
import { getDefaultErrorMsg, getDefautForm } from "./utils/config";

export default {
  name: "ScreenLock",
  data() {
    return {
      form: getDefautForm(),
      rules: {
        password: [
          {
            required: true,
            message: "密码不能为空",
            trigger: "change",
          },
        ],
      },
      errorMsg: getDefaultErrorMsg(),
      submiting: false,
      // 初始idleLock
      idleLock: new IdleLock({
        lockCallback: () => {
          console.log("lockCallback");
          // 时间到，显示锁屏，清除计时、监听
          this.SET_SHOW_LOCK(true);
        },
      }),
      // 是否展示解锁form
      ifShowLockForm: false,
    };
  },
  computed: {
    ...mapState({
      name: (state) => state.user.name,
      showLock: (state) => state.app.showLock,
      lockDuration: (state) => state.app.lockDuration,
    }),
    ...mapGetters(["avatar"]),
  },
  watch: {
    lockDuration: {
      handler(val) {
        // 那么设置定时间隔
        this.idleLock.setLockTimeout({
          lockTimeout: val * 60000,
        });

        // 当前没有锁定，计时
        if (!this.showLock) {
          this.reset();
        }
      },
      immediate: true,
    },
    showLock: {
      handler(val) {
        // 设置锁定，那么取消计时
        if (val) {
          this.$success("已锁定");
          this.idleLock.cleanUp();
          // lock显示，监听keydown事件
          window.addEventListener("keydown", this.handleKeydown);
        } else {
          // 取消锁定，那么重新计时
          this.reset();
          // lock隐藏，取消监听keydown事件
          window.removeEventListener("keydown", this.handleKeydown);
        }
      },
      immediate: true,
    },
  },
  created() {
    // 请求锁屏间隔时间
    this.requestLockDuration();
  },
  beforeDestroy() {
    this.idleLock.cleanUp();
  },
  methods: {
    ...mapActions({
      requestLockDuration: "app/requestLockDuration",
    }),
    ...mapMutations({
      SET_SHOW_LOCK: "app/SET_SHOW_LOCK",
    }),
    reset() {
      // 为0 取消计时
      if (this.lockDuration === 0) {
        this.idleLock.cleanUp();
      } else {
        // 非0 开始计时
        this.idleLock.startUp();
      }
    },
    onSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return;

        this.submiting = true;

        const { data, message } = await validatePassword(this.form);

        // 验证通过
        if (data) {
          this.submiting = false;

          // timeout 为了视觉效果，先取消loading再显示
          await timeoutPromise({ timeout: 300 });

          // 恢复data初始值
          this.resetData();

          // lock消失
          this.SET_SHOW_LOCK(false);
        } else {
          // amazing vue
          this.errorMsg.password = "";
          this.$nextTick(() => {
            this.errorMsg.password = message;
          });
          this.submiting = false;
        }
      });
    },
    resetData() {
      // 清除提示
      this.errorMsg = getDefaultErrorMsg();
      this.$refs.form.resetFields();
      this.ifShowLockForm = false;
    },
    showLockFrom() {
      this.ifShowLockForm = true;

      this.$nextTick(() => {
        try {
          this.$refs.passwordIpt.$refs.password.$refs.elInput.focus();
        } catch (err) {
          console.error(err);
        }
      });
    },
    hideLockFrom() {
      this.ifShowLockForm = false;
    },
    // 监听esc事件
    handleKeydown(event) {
      // 如果当前已显示lock form
      if (this.ifShowLockForm) {
        // 如果按下Esc按键，那么隐藏lock form
        if (event.key === "Escape" || event.code === "Escape") {
          console.log("ESC key pressed");
          // 隐藏lock form
          this.hideLockFrom();
          // 清除当前值
          this.resetData();
        }
      } else {
        // 如果当前lock form隐藏，那么按下如何按键都显示lock form
        this.showLockFrom();
      }
    },
  },
};
