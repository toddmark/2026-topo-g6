import { opsRequest } from '@/api/restful-api'
import store from '@/store/index.js';
import { Message } from 'element-ui'
//传到后端的参数
//单个查询
const getDictionaryInfo = (name) => {
  return opsRequest({
    url: 'api/v1/system/enum/' + name,
    method: 'get',
    name
  })
}
//分页
const page = (parameters) => {
  return opsRequest({
    url: 'api/v1/system/enum/page',
    method: 'post',
    data: parameters
  })
}

const deleteDictionarys = (names) => {
  return opsRequest({
    url: 'api/v1/system/enum/' + names,
    method: 'delete',
    data: names
  })
}


const addDictionary = (enumData) => {
  return opsRequest({
    url: 'api/v1/system/enum',
    method: 'post',
    data: enumData
  })
}

const editDictionary = (params) => {
  return opsRequest({
    url: 'api/v1/system/enum/' + params.name,
    method: 'put',
    data: params
  })
}

const cacheDictionary = async () => {
  const res = await page({ pageNum: 1, pageSize: 10000 })
  if (res.status == 200) {
    const dicObj = {}
    res.data.rows.forEach(dic => {
      dicObj[dic.name] = dic;
    })
    await store.dispatch('dictionary/addictionaryInfo', dicObj)
    console.log('dicObj:', dicObj);
    //localStorage.setItem('dictionary', JSON.stringify(dicObj))
  } else {
    Message.error(res.message);
  }
}

export default {
  page,
  deleteDictionarys,
  getDictionaryInfo,
  cacheDictionary,
  addDictionary,
  editDictionary
}
