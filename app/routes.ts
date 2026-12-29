import { index, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  index('routes/home.tsx'),
  route('screen', 'routes/screen.tsx'),
  route('controller', 'routes/controller.tsx'),
] satisfies RouteConfig
