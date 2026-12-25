// Az egyetlen hely, ahol modellek és árak vannak. Új modell = új sor.
// ep: mintaképből rajzol, szoveg: mintakép nélkül, csak leírásból.
// cost(): becsült LISTAÁR dollárban (akciót nem számol, így a keret inkább óvatos).
export const IMG = {
  nano:  { name: 'Nano Banana 3',   ep: 'google/nano-banana-3/edit', szoveg: 'google/nano-banana-3',            cost: () => .04,
           input: (p, refs) => ({ prompt: p, image_urls: refs, aspect_ratio: '16:9', output_format: 'png' }) },
  gpt:   { name: 'GPT Image 2.5',   ep: 'openai/gpt-image-2.5/flare/edit', szoveg: 'openai/gpt-image-2.5/flare/text-to-image',      cost: () => .06,
           input: (p, refs) => ({ prompt: p, image_urls: refs, image_size: 'landscape_16_9', quality: 'high', output_format: 'png' }) },
  grok:  { name: 'Grok Imagine 2.0', ep: 'xai/grok-imagine-image/v2.0/edit', szoveg: 'xai/grok-imagine-image/v2.0/text-to-image',    cost: n => .06 + .01 * Math.min(n, 3), maxRefs: 3,
           input: (p, refs) => ({ prompt: p, image_urls: refs, aspect_ratio: '16:9', resolution: '1k', quality: 'medium', output_format: 'png' }) },
  muse:  { name: 'Muse Image 2',    ep: 'meta/muse-image-2/edit', szoveg: 'meta/muse-image-2',               cost: () => .01,
           input: (p, refs) => ({ prompt: p, image_urls: refs, aspect_ratio: '16:9' }) }
};
export const VID = {
  muse: { name: 'Muse Video 2', min: 4, max: 15,
    start:  { ep: 'meta/muse-video-2/image-to-video', cost: s => .08 * s,
              input: x => ({ prompt: x.prompt, image_url: x.image, duration: x.sec }) },
    // a folytatás az előző klipet és Oko eredeti képeit is megkapja
    next:   { ep: 'meta/muse-video-2/continue-video', cost: (s, src) => .08 * (s + src),
              input: x => ({ prompt: x.prompt, video_url: x.video, image_urls: x.refs, duration: x.sec }) },
    edit:   { ep: 'meta/muse-video-2/video-to-video', cost: (s, src) => .08 * 2 * src,
              input: x => ({ prompt: x.prompt, video_urls: [x.video], image_urls: x.refs, duration: Math.max(4, Math.round(x.src)) }) } },
  kling: { name: 'Kling 4.0', min: 3, max: 15,
    start:  { ep: 'kling/v4/image-to-video', cost: s => .157 * s,
              input: x => ({ prompt: x.prompt, start_image_url: x.image, duration: x.sec, resolution: '720p' }) },
    // külön "folytatás" végpontja nincs: az utolsó kockából indul, a szereplő képeivel együtt
    next:   { ep: 'kling/v4/reference-to-video', cost: s => .157 * s, frame: true,
              input: x => ({ prompt: x.prompt, start_image_url: x.image, image_urls: x.refs, duration: x.sec, resolution: '720p', aspect_ratio: '16:9' }) },
    edit:   { ep: 'kling/v4/video-to-video/edit', cost: (s, src) => .094 * 2 * src,
              input: x => ({ prompt: x.prompt, video_url: x.video, image_urls: x.refs, resolution: '720p' }) } }
};
