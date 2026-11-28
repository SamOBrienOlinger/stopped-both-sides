// A dependency-free helper shared by the classic head script and ES modules.
// Only this project's CDN preview receives separate records; production keeps
// its established keys. The location argument also makes the rule testable.
(() => {
 const prefix = (location = globalThis.location) =>
  ['raw.githack.com', 'rawcdn.githack.com'].includes(location?.hostname) &&
  location?.pathname?.startsWith('/SamOBrienOlinger/stopped-both-sides/')
   ? 'stopped-both-sides:redesign:' : '';
 const key = (value, location = globalThis.location) => prefix(location) + value;
 globalThis.__stoppedStorage = Object.freeze({prefix, key});
})();
