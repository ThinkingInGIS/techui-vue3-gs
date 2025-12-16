
import { createRouter, createWebHistory,createWebHashHistory,useRoute } from 'vue-router'
import{ defineAsyncComponent } from"vue"
import store from './store'


const router = createRouter({
  history: createWebHashHistory(),
  routes :[
    {
      path: "/",
      name: "layout",
      redirect:"/dashboard",
    },
    {
      path: "/dashboard",
      name: "dashboard",
      component:()=>import("@/views/dashboard/dashboardA-index.vue"),
    }
  ]
});



export default router;

