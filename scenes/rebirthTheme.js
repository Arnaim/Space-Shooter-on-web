// Rebirth's shared visual language. All decorative art is original procedural geometry.
export const palette = { bg: 0x080b19, panel: 0x11192e, cyan: 0x70f4ff, purple: 0x9b79ff, text: '#edf5ff', muted: '#a0adc8', danger: 0xff627f };
export const sectors = [
    { name: 'Nebula Alpha', difficulty: 'Easy', color: 0x70f4ff, detail: 'Quiet frontier / low threat', code: '01' },
    { name: 'Void Core', difficulty: 'Medium', color: 0xa98aff, detail: 'Anomaly belt / rising threat', code: '02' },
    { name: 'Nautolan Prime', difficulty: 'Hard', color: 0xff789c, detail: 'Hostile territory / high threat', code: '03' }
];
export const hex = n => '#' + n.toString(16).padStart(6, '0');
export function label(scene, x, y, value, size = 16, color = palette.text, extra = {}) {
    return scene.add.text(x, y, value, { fontFamily: 'Arial, sans-serif', fontSize: size + 'px', color, ...extra });
}
export function backdrop(scene, accent = palette.purple) {
    const { width: w, height: h } = scene.scale;
    const g = scene.add.graphics();
    g.fillStyle(palette.bg).fillRect(0, 0, w, h);
    for (let i = 12; i > 0; i--) {
        g.fillStyle(accent, 0.018).fillCircle(w * 0.77, h * 0.40, i * 25);
        g.fillStyle(0x334da4, 0.018).fillCircle(w * 0.14, h * 0.82, i * 20);
    }
    const stars = Array.from({ length: 110 }, (_, i) => {
        const s = scene.add.rectangle((i * 137.53) % w, (i * 73.31) % h, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1, i % 5 === 0 ? accent : 0xdceaff, 0.25 + (i % 6) * 0.1);
        return { s, speed: 6 + i % 22 };
    });
    const grid = scene.add.graphics().lineStyle(1, 0x6c85ba, 0.11);
    for (let x = 0; x <= w; x += 40) grid.lineBetween(x, 0, x, h);
    for (let y = 0; y <= h; y += 40) grid.lineBetween(0, y, w, y);
    return delta => { for (const {s,speed} of stars) { s.y += speed * Math.min(delta, 50) / 1000; if (s.y > h) s.y -= h; } };
}
export function panel(scene, x, y, w, h, accent = palette.cyan) {
    const g = scene.add.graphics();
    g.fillStyle(palette.panel, 0.94).fillRoundedRect(x, y, w, h, 12);
    g.lineStyle(1, accent, 0.4).strokeRoundedRect(x, y, w, h, 12);
    g.fillStyle(accent, 0.9).fillRect(x + 14, y, 42, 2);
    return g;
}
export function button(scene, x, y, w, h, value, action, accent = palette.cyan, primary = false) {
    const bg = scene.add.rectangle(x, y, w, h, primary ? accent : palette.panel, 0.96).setStrokeStyle(1, accent, 0.8).setInteractive({ useHandCursor: true });
    const t = label(scene, x, y, value, 18, primary ? '#071320' : palette.text, { fontStyle: 'bold' }).setOrigin(0.5);
    bg.on('pointerover', () => { bg.setFillStyle(primary ? 0xffffff : accent, primary ? 1 : 0.24); });
    bg.on('pointerout', () => bg.setFillStyle(primary ? accent : palette.panel, 0.96));
    bg.on('pointerdown', () => { playCue(scene, 'select'); action(); });
    return { bg, t };
}
export function playCue(scene, kind) {
    if (scene.sound.mute) return;
    const ctx = scene.sound.context;
    if (!ctx || ctx.state !== 'running') return;
    const preset = { shot: [740, 220, 0.065, 0.045, 'triangle'], hit: [170, 72, 0.13, 0.10, 'sawtooth'], explode: [110, 35, 0.22, 0.10, 'triangle'], select: [420, 790, 0.09, 0.05, 'sine'] }[kind];
    if (!preset) return;
    const [from, to, duration, volume, type] = preset;
    try {
        const start = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(from, start); osc.frequency.exponentialRampToValueAtTime(to, start + duration);
        gain.gain.setValueAtTime(volume * scene.sound.volume + 0.0001, start); gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain); gain.connect(ctx.destination); osc.onended = () => { osc.disconnect(); gain.disconnect(); };
        osc.start(start); osc.stop(start + duration);
    } catch { /* Audio is optional on unsupported devices. */ }
}
