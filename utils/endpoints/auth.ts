import { defaults } from '../defaults';

export const auth = {
  login: {
    v1: {
      ...defaults.methods.POST,
      ...defaults.versions.v1,
      uri: '/auth/login',
    },
  },
  register: {
    v1: {
      ...defaults.methods.POST,
      ...defaults.versions.v1,
      uri: '/auth/register',
    },
  },
  logout: {
    v1: {
      ...defaults.methods.POST,
      ...defaults.versions.v1,
      uri: '/auth/logout',
    },
  },
  me: {
    v1: {
      ...defaults.methods.GET,
      ...defaults.versions.v1,
      uri: '/auth/me',
    },
  },
};
