import { defaults } from '../defaults';

export const ads = {
  list: {
    v1: {
      ...defaults.methods.GET,
      ...defaults.versions.v1,
      uri: '/ads',
    },
  },
  create: {
    v1: {
      ...defaults.methods.POST,
      ...defaults.versions.v1,
      uri: '/ads',
    },
  },
  get: {
    v1: {
      ...defaults.methods.GET,
      ...defaults.versions.v1,
      uri: '/ads/:id',
    },
  },
  update: {
    v1: {
      ...defaults.methods.PUT,
      ...defaults.versions.v1,
      uri: '/ads/:id',
    },
  },
  patch: {
    v1: {
      ...defaults.methods.PATCH,
      ...defaults.versions.v1,
      uri: '/ads/:id',
    },
  },
  remove: {
    v1: {
      ...defaults.methods.DELETE,
      ...defaults.versions.v1,
      uri: '/ads/:id',
    },
  },
};
