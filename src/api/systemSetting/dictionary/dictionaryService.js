import {opsRequest} from '@/api/restful-api'

//传到后端的参数
//单个查询
const getDictionaryInfo = (name) => {
  //console.log("1进入getDictionaryInfo")
  //console.log(name)
  //console.log(typeof(name))
  // return API.get('api/v1/system/enum', {
  //   headers: {
  //     authorization: getToken()
  //   }
  // })
  return opsRequest({
    url: 'api/v1/system/enum/'+name,
    method: 'get',
    name
    // params: {
    //   name
    // }
  })
}
//分页
const queryDictionaryList = (params) => {
  //console.log("1进入queryDictionaryList")
  //console.log(params)
  //console.log(typeof(params))
  return opsRequest({
    url: 'api/v1/system/enum',
    method: 'get',
    params
  })
}

const deleteDictionarys = (names) => {
  //console.log("1进入deleteDictionarys")
  //console.log(names)
  return opsRequest({
    url: 'api/v1/system/enum/'+names,
    method: 'delete',
    data: names
    // params: {
    //   names
    // }
  })
}


const addDictionary = (enumData) => {
  //console.log("1进入addDictionary")
  //console.log(enumData)
  ////console.log(typeof(enumData))
  return opsRequest({
    url: 'api/v1/system/enum',
    method: 'post',
    data: enumData
  })
}

const editDictionary = (params) => {
  //console.log("1进来editDictionary")
  //console.log(params)
  ////console.log(typeof(params))
  return opsRequest({
    url: 'api/v1/system/enum/'+params.name,
    method: 'put',
    //body: params
    data: params
  })
}


// const deleteDictionary = (id) => {
//   return opsRequest({
//     url: 'api/system/deleteDictionary',
//     method: 'get',
//     params: {
//       id
//     }
//   })
// }

// const saveDictionary = (params) => {
//   return opsRequest({
//     url: 'api/system/saveDictionary',
//     method: 'post',
//     data: params
//   })
// }


// const queryAllDictionary = () => {
//   return opsRequest({
//     url: 'api/v1/system/allDictionary',
//     method: 'get'
//   })
// }

const cacheDictionary = async () => {
  //console.log("执行一次常熟字典缓存,看dicObj是啥")
  const res = await queryDictionaryList({currentPage: 1,label: "",pageSize: 10000})
  const dicObj = {}
  ////console.log(res.data.list)
  res.data.list.forEach(dic => {
    // if(dic.options != null){
    //   //传过来的options里的value都是string
    //   //根据datatype，如果是number，就把value的值变为number属性
    //   if(dic.dataType=="number"){
    //     for(let i=0;i<dic.options.length;i++){
    //       dic.options[i].value = Number(dic.options[i].value)
    //       //console.log(typeof(dic.options[i].value))
    //     }
    //   }else if(dic.dataType=="boolean"){
    //     for(let i=0;i<dic.options.length;i++){
    //       dic.options[i].value = JSON.parse(dic.options[i].value)
    //       //console.log(typeof(dic.options[i].value))
    //     }
    //   }
    // }
    dicObj[dic.name] = dic;
  })
  //console.log(dicObj)
  localStorage.setItem('dictionary', JSON.stringify(dicObj))
}

export default {
  queryDictionaryList,
  deleteDictionarys,
  getDictionaryInfo,
  cacheDictionary,
  addDictionary,
  editDictionary
}
