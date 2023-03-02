<template>
  <!-- <div class="userbar"> -->
  <div class="userbar-container">
    <hite-badge :value="10" class="userbar-badge">
      <div class="msg-wrapper">
        <svg-icon icon-class="hite-msg"></svg-icon>
      </div>
    </hite-badge>
    <div class="avater-img">
      <img referrerpolicy="no-referrer" src="@/icons/img/avatar.png" style="height: 100%; width: 100%;" />
    </div>
    <el-dropdown>
      <span class="el-dropdown-link" style="padding: 10px;">
        <i class="el-icon-caret-bottom" style="color: #E3E4EA;"></i>
      </span>
      <el-dropdown-menu slot="dropdown" class="login-logout">
        <el-dropdown-item>{{name}}</el-dropdown-item>
        <el-dropdown-item>重置密码</el-dropdown-item>
        <el-dropdown-item>个人偏好</el-dropdown-item>
        <el-dropdown-item @click.native="popLogout">退出登录</el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Breadcrumb from '@/components/element-admin/Breadcrumb';
import Hamburger from '@/components/element-admin/Hamburger';
import { getUserInfo } from '@/utils/auth'

export default {
  components: {
    Breadcrumb,
    Hamburger,
  },
  data() {
    return {
      name: ''
    }
  },
  computed: {
    ...mapGetters([
      'sidebar',
      'avatar',
      'device'
    ])
  },
  created() {
    const userInfo = JSON.parse(getUserInfo())
    this.name = userInfo.name
  },
  methods: {
    toggleSideBar() {
      this.$store.dispatch('app/toggleSideBar')
    },
    async logout() {
      await this.$store.dispatch('user/userLogout')
      this.$router.push(`/login?redirect=${this.$route.fullPath}`)
    },
    popLogout() {
      this.$confirm('确认退出登录吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.logout()
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.userbar-container {
  position:fixed; 
  right: 22px; 
  top: 18px; 
  width: 136px; 
  display: flex; 
  justify-content:space-between; 
  align-items: center;
  .userbar-badge {
   .msg-wrapper {
    width: 32px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    background: rgba(199,208,229,0.1);
    border-radius: 4px 4px 4px 4px;
   }
  }
  .avater-img {
    width: 40px;
    height: 40px;
    margin-left: 15px;
    background: #404451;
    border-radius: 20px;
    overflow: hidden;
  }
  .userbar {
    float: right;
    width: 200px;
    height: 60px;
    overflow: hidden;
    position: relative;
    box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
    background-color: rgb(48, 65, 86);
  
    .hamburger-container {
      line-height: 46px;
      height: 100%;
      float: left;
      cursor: pointer;
      transition: background .3s;
      -webkit-tap-highlight-color: transparent;
  
      &:hover {
        background: rgba(0, 0, 0, .025)
      }
    }
  
    .breadcrumb-container {
      float: left;
    }
  
    .errLog-container {
      display: inline-block;
      vertical-align: top;
    }
  
    .right-menu {
      float: right;
      height: 100%;
      line-height: 50px;
  
      &:focus {
        outline: none;
      }
  
      .right-menu-item {
        display: inline-block;
        padding: 0 8px;
        height: 100%;
        font-size: 18px;
        color: #5a5e66;
        vertical-align: text-bottom;
  
        &.hover-effect {
          cursor: pointer;
          transition: background .3s;
  
          &:hover {
            background: rgba(0, 0, 0, .025)
          }
        }
      }
  
      .avatar-container {
        margin-right: 30px;
  
        .avatar-wrapper {
          margin-top: 5px;
          position: relative;
  
          .user-avatar {
            cursor: pointer;
            width: 40px;
            height: 40px;
            border-radius: 10px;
          }
  
          .el-icon-caret-bottom {
            cursor: pointer;
            position: absolute;
            right: -20px;
            top: 25px;
            font-size: 12px;
          }
        }
      }
    }
  }
}
.login-logout {
  background: #474D5C;
  border-radius: 4px 4px 4px 4px;
  border: 1px solid #3D4355;
  padding: 6px 0px 3px;
  .el-dropdown-menu__item {
    height: 32px;
    font-size: 14px;
    font-weight: 400;
    color: #39ADFF;
    line-height: 32px;
    padding: 0 24px;
    &:not(.is-disabled):hover, &:focus {
      background-color: #3A3F4F;
      // color: #46a6ff;
    }
  }
  ::v-deep .popper__arrow {
    border-bottom-color: #495778;
    border-top-color: #495778;
    &::after {
      border-bottom-color: #3D4355;
      border-top-color: #3D4355;
    }
  }
}
</style>
