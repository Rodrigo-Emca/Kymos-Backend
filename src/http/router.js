/**
 * Enrutador HTTP minimalista para desacoplar cada módulo de negocio en su propio archivo.
 */
export class Router {
  constructor() {
    this.routes = [];
  }

  register(method, path, handler) {
    this.routes.push({ method: method.toUpperCase(), path, handler });
  }

  get(path, handler) {
    this.register('GET', path, handler);
  }

  post(path, handler) {
    this.register('POST', path, handler);
  }

  put(path, handler) {
    this.register('PUT', path, handler);
  }

  delete(path, handler) {
    this.register('DELETE', path, handler);
  }

  match(method, pathname) {
    const normalized = method.toUpperCase();
    return this.routes.find((route) => route.method === normalized && route.path === pathname) ?? null;
  }
}
