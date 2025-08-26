/**
 * 表单工具类 - 提供表单相关的静态工具方法
 */
export default class FormUtils {
  /**
   * 验证邮箱格式
   * @param {string} email - 邮箱地址
   * @returns {boolean} 邮箱格式是否正确
   */
  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * 验证手机号格式
   * @param {string} phone - 手机号
   * @returns {boolean} 手机号格式是否正确
   */
  static validatePhone(phone) {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  }

  /**
   * 格式化表单数据
   * @param {Object} formData - 表单数据对象
   * @returns {Object} 格式化后的表单数据
   */
  static formatFormData(formData) {
    const formatted = {};
    
    for (const key in formData) {
      if (formData.hasOwnProperty(key)) {
        // 去除字符串两端空格
        if (typeof formData[key] === 'string') {
          formatted[key] = formData[key].trim();
        } else {
          formatted[key] = formData[key];
        }
      }
    }
    
    return formatted;
  }

  /**
   * 检查表单是否为空
   * @param {Object} formData - 表单数据对象
   * @returns {boolean} 表单是否为空
   */
  static isFormEmpty(formData) {
    if (!formData) return true;
    
    return Object.keys(formData).length === 0;
  }

  /**
   * 获取表单错误信息
   * @param {Object} errors - 错误对象
   * @returns {string} 第一个错误信息
   */
  static getFirstError(errors) {
    if (!errors) return '';
    
    const keys = Object.keys(errors);
    if (keys.length > 0) {
      return errors[keys[0]];
    }
    
    return '';
  }
}