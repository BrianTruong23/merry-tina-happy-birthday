// Background music: "hai mươi hai (22)" — AMEE x Hứa Kim Tuyền, played through
// YouTube's embedded player, kept out of sight so only the ♪ button shows.
// It starts on her first tap, from 0:30, and loops back to 0:30 for the whole story.

export function createMusic(videoId, startAt = 30) {
  const box = document.createElement("div");
  box.className = "music";
  box.hidden = true;
  box.innerHTML = `<div class="music-frame"><div id="yt-music"></div></div>
    <button class="music-toggle" type="button" aria-label="Tạm dừng nhạc" title="Nhạc: hai mươi hai (22)">♪</button>`;
  document.body.append(box);
  const toggle = box.querySelector(".music-toggle");

  let player = null, ready = false, wanted = false, playing = false, failed = false;
  const setUi = () => {
    box.classList.toggle("is-playing", playing);
    toggle.textContent = playing ? "♪" : "▷";
    toggle.setAttribute("aria-label", playing ? "Tạm dừng nhạc" : "Bật nhạc");
  };

  window.onYouTubeIframeAPIReady = () => {
    player = new window.YT.Player("yt-music", {
      host: "https://www.youtube-nocookie.com",
      width: "100%",
      height: "100%",
      videoId,
      playerVars: { playsinline: 1, start: startAt, rel: 0, controls: 1, modestbranding: 1 },
      events: {
        onReady() {
          ready = true;
          player.setVolume(55);
          if (wanted) player.playVideo();
        },
        onStateChange(e) {
          // Loop back to the chosen start, not to 0:00.
          if (e.data === window.YT.PlayerState.ENDED) {
            player.seekTo(startAt, true);
            player.playVideo();
            return;
          }
          playing = e.data === window.YT.PlayerState.PLAYING;
          setUi();
        },
        onError() {
          // Embedding refused or video gone: quietly step aside.
          failed = true;
          box.hidden = true;
        },
      },
    });
  };
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  s.async = true;
  document.head.append(s);

  toggle.addEventListener("click", () => {
    if (!ready) return;
    if (playing) player.pauseVideo();
    else player.playVideo();
  });

  return {
    /** Call from a tap or key press, so the browser lets it play with sound. */
    start() {
      if (failed) return;
      box.hidden = false;
      wanted = true;
      if (ready && !playing) player.playVideo();
    },
  };
}
