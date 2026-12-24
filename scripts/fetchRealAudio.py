import os
import subprocess
import tempfile
import urllib.parse
import urllib.request

ROOT = os.getcwd()
ANIMALS_OUT = os.path.join(ROOT, "public", "assets", "audio", "animals")
SFX_OUT = os.path.join(ROOT, "public", "assets", "audio", "sfx")
os.makedirs(ANIMALS_OUT, exist_ok=True)
os.makedirs(SFX_OUT, exist_ok=True)

ESC50 = "https://raw.githubusercontent.com/karolpiczak/ESC-50/master/audio/"
ESMAE = "https://raw.githubusercontent.com/IkunoZ/EsmaeSounds/main/sound-files/"
ASP = "https://raw.githubusercontent.com/roman-smirnov/AnimalSoundPlayer/master/app/src/main/assets/"
GOOGLE = "https://actions.google.com/sounds/v1/"
TONE = "https://raw.githubusercontent.com/nbrosowsky/tonejs-instruments/master/samples/"

def q_url(base, fname):
    return base + urllib.parse.quote(fname)

# Each entry: (dest_dir, id, url, max_dur_sec, start_trim_sec)
JOBS = [
    # --- 14 Core Animals & Birds ---
    (ANIMALS_OUT, "lion", ESMAE + "lion.mp3", 2.6, 0.0),
    (ANIMALS_OUT, "dog", q_url(ASP, "Bassett hound barking animals045.wav"), 2.2, 0.0),
    (ANIMALS_OUT, "cat", q_url(ASP, "Cat meow animals020.wav"), 2.0, 0.0),
    (ANIMALS_OUT, "duck", q_url(ASP, "Duck-quacking animals038.wav"), 2.2, 0.0),
    (ANIMALS_OUT, "frog", ESC50 + "1-15689-A-4.wav", 2.4, 0.0),
    (ANIMALS_OUT, "elephant", ESMAE + "elephant.mp3", 2.5, 0.0),
    (ANIMALS_OUT, "cow", q_url(ASP, "Cow animals055.wav"), 2.5, 0.0),
    (ANIMALS_OUT, "bird", ESC50 + "1-100038-A-14.wav", 2.5, 0.0),
    (ANIMALS_OUT, "sheep", q_url(ASP, "Sheep - ewe animals112.wav"), 2.2, 0.0),
    (ANIMALS_OUT, "rooster", ESC50 + "1-26806-A-1.wav", 2.6, 0.0),
    (ANIMALS_OUT, "owl", GOOGLE + "animals/owl_hooting.ogg", 2.6, 0.0),
    (ANIMALS_OUT, "pig", q_url(ASP, "Hog gruntsanimals062.wav"), 2.2, 0.0),
    (ANIMALS_OUT, "horse", q_url(ASP, "Horse-whinnying animals036.wav"), 2.4, 0.0),
    (ANIMALS_OUT, "monkey", ESMAE + "monkey.mp3", 2.4, 0.0),

    # --- Bonus Real Wild Animals & Birds ---
    (ANIMALS_OUT, "tiger", ESMAE + "tiger.mp3", 2.5, 0.0),
    (ANIMALS_OUT, "hen", q_url(ASP, "Chickens animals051.wav"), 2.2, 0.0),
    (ANIMALS_OUT, "crow", ESC50 + "1-103298-A-9.wav", 2.2, 0.0),
    (ANIMALS_OUT, "cuckoo", ESMAE + "cuckoo.mp3", 2.4, 0.0),
    (ANIMALS_OUT, "goose", q_url(ASP, "Geese animals116.wav"), 2.2, 0.0),
    (ANIMALS_OUT, "bee", GOOGLE + "animals/bee_buzz.ogg", 2.2, 0.0),

    # --- Real Recorded Cartoon Effects & Musical Instruments ---
    (SFX_OUT, "boing", GOOGLE + "cartoon/cartoon_boing.ogg", 1.8, 0.0),
    (SFX_OUT, "pop", GOOGLE + "cartoon/pop.ogg", 0.9, 0.0),
    (SFX_OUT, "sparkle", GOOGLE + "cartoon/wind_chimes.ogg", 2.2, 0.0),
    (SFX_OUT, "whistle", GOOGLE + "cartoon/slide_whistle_rise_and_fall.ogg", 1.8, 0.0),
    (SFX_OUT, "laser", GOOGLE + "cartoon/ufo_zip_whistle.ogg", 1.6, 0.0),
    (SFX_OUT, "cheer", GOOGLE + "crowds/team_cheer.ogg", 2.4, 0.0),
    (SFX_OUT, "train", GOOGLE + "cartoon/wooden_train_whistle.ogg", 2.0, 0.0),
    (SFX_OUT, "drum", GOOGLE + "cartoon/punchline_drum.ogg", 2.2, 0.0),
    (SFX_OUT, "guitar", TONE + "guitar-acoustic/C4.mp3", 2.0, 0.0),
    (SFX_OUT, "bell", GOOGLE + "cartoon/jingle_bells.ogg", 1.8, 0.0),
    (SFX_OUT, "xylophone", GOOGLE + "cartoon/xylophone_tip_toe_scale_up.ogg", 2.0, 0.0),
    (SFX_OUT, "trumpet", TONE + "trumpet/C4.mp3", 1.8, 0.0),
    (SFX_OUT, "piano", TONE + "piano/C4.mp3", 2.0, 0.0),
]

def probe_dur(path):
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", path],
        capture_output=True, text=True
    )
    try:
        return float(r.stdout.strip())
    except Exception:
        return 0.0

def download(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 KidsStudioAudio/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    return len(data)

def process_one(out_dir, name, url, max_dur, start_trim):
    out_mp3 = os.path.join(out_dir, f"{name}.mp3")
    with tempfile.NamedTemporaryFile(suffix=os.path.splitext(urllib.parse.urlparse(url).path)[1] or ".bin", delete=False) as tf:
        tmp_in = tf.name
    try:
        raw_bytes = download(url, tmp_in)
        raw_dur = probe_dur(tmp_in)
        if raw_dur < 0.15:
            print(f"FAIL {name:12s} bad audio (dur={raw_dur}, bytes={raw_bytes}) from {url}")
            return False

        # First pass: trim leading silence, cap length, normalize loudness, clean fade-out
        fade_start = max(0.2, min(max_dur, raw_dur) - 0.18)
        af = (
            f"silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,"
            f"atrim=0:{max_dur},"
            f"asetpts=PTS-STARTPTS,"
            f"afade=t=out:st={fade_start:.2f}:d=0.16,"
            f"loudnorm=I=-15:TP=-1.5:LRA=11"
        )
        cmd = [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-ss", str(start_trim),
            "-i", tmp_in,
            "-af", af,
            "-ac", "1", "-ar", "24000", "-b:a", "64k",
            out_mp3
        ]
        subprocess.run(cmd, check=True)

        final_dur = probe_dur(out_mp3)
        final_sz = os.path.getsize(out_mp3)

        # If silenceremove trimmed too aggressively, re-run without silenceremove
        if final_dur < 0.25 or final_sz < 2000:
            fade_s = max(0.12, min(max_dur, raw_dur) - 0.14)
            af2 = f"atrim=0:{max_dur},asetpts=PTS-STARTPTS,afade=t=out:st={fade_s:.2f}:d=0.12,loudnorm=I=-15:TP=-1.5:LRA=11"
            subprocess.run([
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-i", tmp_in, "-af", af2, "-ac", "1", "-ar", "24000", "-b:a", "64k", out_mp3
            ], check=True)
            final_dur = probe_dur(out_mp3)
            final_sz = os.path.getsize(out_mp3)

        print(f"OK   {os.path.basename(out_dir)}/{name + '.mp3':15s} raw={raw_dur:4.1f}s -> {final_dur:4.2f}s ({final_sz//1024:2d} KB)")
        return True
    except Exception as e:
        print(f"ERR  {name:12s} {e}")
        return False
    finally:
        if os.path.exists(tmp_in):
            os.unlink(tmp_in)

def main():
    ok = 0
    for job in JOBS:
        if process_one(*job):
            ok += 1
    print(f"\nSUMMARY: {ok}/{len(JOBS)} real audio MP3 files created & verified.")

if __name__ == "__main__":
    main()
