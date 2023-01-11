const mockPerson = require('./person.json');


module.exports = [
  {
    url: '/sso/api/person',
    type: 'get',
    response: c => {
      // return {
      //   status: 200,
        return mockPerson;
      // }
    }
  }
]
