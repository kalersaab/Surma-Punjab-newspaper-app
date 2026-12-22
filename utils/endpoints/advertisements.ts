import { defaults } from '../defaults';

export const advertisements = {
  list: {
    v1: {
      ...defaults.methods.GET,
      ...defaults.versions.v1,
      uri: '/advertisements',
    },
  },
  create: {
    v1: {
      ...defaults.methods.POST,
      ...defaults.versions.v1,
      uri: '/advertisements',
    },
  },
  get: {
    v1: {
      ...defaults.methods.GET,
      ...defaults.versions.v1,
      uri: '/advertisements/:id',
    },
  },
  update: {
    v1: {
      ...defaults.methods.PUT,
      ...defaults.versions.v1,
      uri: '/advertisements/:id',
    },
  },
  patch: {
    v1: {
      ...defaults.methods.PATCH,
      ...defaults.versions.v1,
      uri: '/advertisements/:id',
    },
  },
  remove: {
    v1: {
      ...defaults.methods.DELETE,
      ...defaults.versions.v1,
      uri: '/advertisements/:id',
    },
  },
};
