import { defineConfig } from 'vite'

// Cache Three's math/scene graph separately from its WebGL renderer and the dioramas.
export default defineConfig({
  build:{
    rollupOptions:{
      output:{
        manualChunks(id){
          if(id.endsWith('/three/build/three.core.js'))return 'three-core'
          if(id.endsWith('/three/build/three.module.js'))return 'three-renderer'
        }
      }
    }
  }
})
