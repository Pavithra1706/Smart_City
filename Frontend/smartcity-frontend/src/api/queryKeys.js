// All complaint keys share the ['complaints'] prefix, so one invalidation refreshes every list and detail.
export const qk = {
  complaints: {
    root: ['complaints'],
    all: ['complaints', 'all'],
    citizen: (userId) => ['complaints', 'citizen', userId],
    officer: ['complaints', 'officer'],
    detail: (id) => ['complaints', 'detail', String(id)],
    photos: (id) => ['complaints', 'photos', String(id)],
    history: (id) => ['complaints', 'history', String(id)],
  },
  departments: ['departments'],
  officers: ['officers'],
  managers: ['managers'],
  profile: (userId) => ['profile', userId],
};
