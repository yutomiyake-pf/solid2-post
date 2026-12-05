import { lazy } from "solid-js";
import { createRouter } from "@solidjs/router";
export const Router = createRouter({
  routes: [
    { path: "/", component: lazy(() => import("./pages/Top")) },
    { path: "/posts/:id", component: lazy(() => import("./pages/Post")) },
  ],
});
export const { paths } = Router;
