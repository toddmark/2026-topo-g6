export const originalText = `
const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.// not worred about errors in my test, so I am not checking them.
  //get current version
const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version
const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version
const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version

const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version
  idbVersion(DATA_STORE)
  // send that version to the API
  .then( ({ v, localv }) => {
    return api(localv || v)
  })
  // get the data back from the api
  .then(data => {
    return idb(DATA_STORE, Math.floor(data.v), data)
  })
  // now you have the updated data from the indexedDB.

  // TODO: send a data merged event with the merged data. -------------------------------------------------------------------
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.

  .then( data => console.log('should be good',data))
  .catch( (err) => console.log(err) );
};
`;

export const modifiedText = `
const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version
const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version
const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version
const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version

const dataSet = (DATA_STORE) => {
  // not worred about errors in my test, so I am not checking them.
  //get current version
  // sunxuedong
  idbVersion(DATA_STORE)
  // send that version to the API
  .then( ({ v, localv }) => {
    return api(localv || v)
  })
  .then(data => {
    return idb(DATA_STORE, Math.floor(data.v), data)
  })
  // now you have the updated data from the indexedDB.

  // TODO: send a data merged event with the merged data. df -------------------------------------------------------------------
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.
  // this can be used by the data binder.

  .catch( (err) => console.log(err) );
};
`;
