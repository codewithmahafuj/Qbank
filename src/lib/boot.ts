// Route-level entrance animations must not start invisible while a view
// transition is snapshotting the arriving page, or the snapshot shows a hole.
// On first load there is no view transition, so entrances play; on client-side
// navigation the PageTransition is the entrance and content renders complete.
let booted = false;

export function markBooted() {
  booted = true;
}

export function hasBooted() {
  return booted;
}