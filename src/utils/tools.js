function dispatchEventStorage() {
  const signSetItem = localStorage.setItem
  localStorage.setItem = function(key, val) {
      if(key === 'theme') {
        let setEvent = new Event('themeChange')
        setEvent.key = key
        setEvent.newValue = val
        window.dispatchEvent(setEvent)
      }
      signSetItem.apply(this, arguments)
  }
}

export default dispatchEventStorage;
