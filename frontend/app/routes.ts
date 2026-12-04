import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("home.tsx"),
  route("movie/:id", "./movie.tsx"),
  route("login", "./login.tsx"),
  route("join", "./join.tsx"),
  route("forget-password", "./forget-password.tsx"),
  route("reset-password", "./reset-password.tsx"),
] satisfies RouteConfig;
