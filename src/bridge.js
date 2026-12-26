const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('lilgree',{chooseModel:()=>ipcRenderer.invoke('choose-model')})
