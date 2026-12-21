/* /demo-shop-v1: the video and where it rests. When a new render replaces the video, change only this file.
   tour.mp4      the walk, forward; tour_rev.mp4 the same video reversed for scrolling back (assets/dome-v1/).
   duration      length of tour.mp4 in seconds.
   stops         where the camera rests, in video seconds. kind: 'start' (garden, intro text), 'hall', or 'pavilion' with slot = WordPress attribute Pedestal (1..7).
   CURRENT VIDEO: v9 render (garden to hall to pavilions 1..7, current idols). The first-version video is kept in assets/dome-v1/old/. */
export const TOUR = {
  fwd: '/assets/dome-v1/tour.mp4',
  rev: '/assets/dome-v1/tour_rev.mp4',
  poster: '/assets/dome-v1/poster.jpg',
  duration: 29.125,
  speed: 1.4,          // playback speed between neighbouring stops (1 = as rendered): hops of about 2.5 s, the entrance about 6 s
  fastSpeed: 3,      // when a dot jumps over several stops
  easeSeconds: 0.5,    // how long the speed ramps up and down at each stop
  stops: [
    { id: 'start', t: 3.8, kind: 'start' }   /* eye level at the entrance; the first 3.8 s of the video are an aerial shot and are skipped */,
    { id: 'hall', t: 8.083, kind: 'hall' },
    { id: 'p1', t: 11.083, kind: 'pavilion', slot: 1 },
    { id: 'p2', t: 14.083, kind: 'pavilion', slot: 2 },
    { id: 'p3', t: 17.083, kind: 'pavilion', slot: 3 },
    { id: 'p4', t: 20.083, kind: 'pavilion', slot: 4 },
    { id: 'p5', t: 23.083, kind: 'pavilion', slot: 5 },
    { id: 'p6', t: 26.083, kind: 'pavilion', slot: 6 },
    { id: 'p7', t: 29.083, kind: 'pavilion', slot: 7 },
  ],
};
