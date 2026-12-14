import { defaults } from "../defaults";

export const articles = {
  list: {
    v1: {
      ...defaults.methods.GET,
      ...defaults.versions.v1,
      uri: "/articles",
    },
  },
  create: {
    v1: {
      ...defaults.methods.POST,
      ...defaults.versions.v1,
      uri: "/articles",
    },
  },
  get: {
    v1: {
      ...defaults.methods.GET,
      ...defaults.versions.v1,
      uri: "/articles/:id",
    },
  },
  update: {
    v1: {
      ...defaults.methods.PUT,
      ...defaults.versions.v1,
      uri: "/articles/:id",
    },
  },
  patch: {
    v1: {
      ...defaults.methods.PATCH,
      ...defaults.versions.v1,
      uri: "/articles/:id",
    },
  },
  remove: {
    v1: {
      ...defaults.methods.DELETE,
      ...defaults.versions.v1,
      uri: "/articles/:id",
    },
  },
};
