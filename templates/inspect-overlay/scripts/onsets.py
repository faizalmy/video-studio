# Where each click actually sounds in a rendered mp4, in frames, to check against the picture's click frames.
# Run: python3 scripts/onsets.py out/inspect.mp4 [fps=30]
import array, math, subprocess, sys
fps = float(sys.argv[2]) if len(sys.argv) > 2 else 30
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vn', '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
a = array.array('f', raw); pk = max(abs(x) for x in a)
on, i = [], 0
while i < len(a):
    if abs(a[i]) > pk * 0.3: on.append(i / 48000); i += int(0.3 * 48000)
    else: i += 1
print('peak %.1f dB' % (20 * math.log10(pk)), 'onsets', ['f%.1f' % (t * fps) for t in on])
