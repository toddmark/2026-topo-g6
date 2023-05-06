// const mockDictionaryList = require('./dictionaryList.json');
// const mockDictionaryInfo = require('./dictionaryInfo.json');


// module.exports = [
//   //查询单个
//   {
//     url: '/api/v1/system/enum/system_flag',
//     type: 'get',
//     response: c => {
//       //console.log("2进入getDictionaryInfo")
//       // let { name } = c.query
//       // for(let v of mockDictionaryInfo.values()) {
//       //   if (v.name == name) {
//       //     return {
//       //       status: 200,
//       //       data: v
//       //     }
//       //   }
//       // }
//       // return {
//       //   status: 200,
//       //   data: null
//       // }
//       return mockDictionaryInfo
//     }
//   },
//   // 分页
//   {
//     url: '/api/v1/system/enum',
//     type: 'get',
//     response: c => {
//       //console.log("2进入queryDictionaryList")
//       // let { label, currentPage, pageSize } = c.query
//       // currentPage = Number.parseInt(currentPage)
//       // pageSize = Number.parseInt(pageSize)
//       // let tempList = mockDictionaryList
//       // //name搜索查询需要
//       // if (label && label.trim()) {
//       //   tempList = mockDictionaryList.filter(item => item.label.includes(label.trim()))
//       // }
//       // const result = tempList.slice((currentPage-1)*pageSize, currentPage*pageSize)
//       // return {
//       //   status: 200,
//       //   data: {
//       //     data: result,
//       //     total: tempList.length        
//       //   }
//       // }
//       return mockDictionaryList
//     }
//   },
  
//   //删除
//   {
//     url: '/api/v1/system/enum',
//     type: 'delete',
//     response: c => {
//       return {
//         //data: "string",
//         //message: "string",
//         status: 200
//       }
//     }
//   },
//   //创建
//   {
//     url: '/api/v1/system/enum',
//     type: 'post',
//     response: c => {
//       return {
//         status: 200,
//       }
//     }
//   },
//   //编辑
//   {
//     url: '/api/v1/system/enum',
//     type: 'put',
//     response: c => {
//       return {
//         status: 200,
//       }
//     }
//   },

//   // {
//   //   url: '/api/v1/system/allDictionary',
//   //   type: 'get',
//   //   response: c => {
//   //     // return {
//   //     //   status: 200,
//   //     //   data: mockDictionaryList
//   //     // }
//   //     return mockDictionaryList
//   //   }
//   // },
  
//   // {
//   //   url: '/ops/api/system/deleteDictionary',
//   //   type: 'get',
//   //   response: c => {
//   //     return {
//   //       status: 200
//   //     }
//   //   }
//   // },
//   // {
//   //   url: '/ops/api/system/saveDictionary',
//   //   type: 'post',
//   //   response: c => {
//   //     return {
//   //       status: 200,
//   //     }
//   //   }
//   // },
  
// ]
