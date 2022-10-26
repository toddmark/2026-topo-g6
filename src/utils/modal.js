'use strict';

import { MessageBox } from 'element-ui';

function confirm(title,msg,func,cancelFunc) {
  MessageBox.confirm(msg, title, {
    cancelButtonClass: 'el-button--mini',
    confirmButtonClass: 'el-button--mini',
    cancelButtonText: '取 消',
    confirmButtonText: '确 定',
    type: 'error'
  }).then(() => {
    func();
  }).catch(() => {
    if(cancelFunc){
      cancelFunc();
    }
  });
}

function error(title,msg) {
  MessageBox.alert(msg, title, {
    cancelButtonClass: 'el-button--mini',
    confirmButtonClass: 'el-button--mini',
    cancelButtonText: '关闭',
    showConfirmButton:false,
    showCancelButton:true,
    type: 'error'
  });
}

function notify(title,msg) {
  MessageBox.alert(msg,title, {
    cancelButtonClass: 'el-button--mini',
    confirmButtonClass: 'el-button--mini',
    confirmButtonText: '确定',
    type: 'warning',
    callback: action => {
    }
  });
}

export  default {
  confirm,
  error,
  notify
};
