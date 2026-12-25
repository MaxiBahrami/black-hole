"""Turns recordings from gwosc.org (HDF5, 32 seconds or longer, 4096 numbers per second) into the data files of the lab. Needs nothing but Python.
   python3 -I tools/recording.py GW190814 1249852257.01 1249852241 H1=file.hdf5 L1=file.hdf5 V1=file.hdf5 > data/gw190814.js
The first number is the moment of the crash at Hanford. The official list rounds it to a tenth of a second, so the hundredths come from our own search. The second number is the start of the recording.
It reads only this simple kind of HDF5 file: numbers of 8 bytes in pieces, packed with zlib. It stops when anything is different."""
import base64, re, struct, sys, zlib
N, RATE = 131072, 4096
def pieces(d, at):
    """one leaf of the tree that says where the pieces are: 24 bytes key (size, filters switched off, two offsets), 8 bytes address"""
    kind, level, used = struct.unpack("<BBH", d[at + 4:at + 8]); assert d[at:at + 4] == b"TREE" and kind == 1 and level == 0
    for i in range(used):
        size, off, first, zero, where = struct.unpack("<IIQQQ", d[at + 24 + 32 * i:at + 56 + 32 * i]); assert off == 0 and zero == 0
        yield first, zlib.decompress(d[where:where + size])
def leaves(d, at):
    """long recordings have so many pieces that the tree has branches"""
    kind, level, used = struct.unpack("<BBH", d[at + 4:at + 8]); assert d[at:at + 4] == b"TREE" and kind == 1 and level < 3
    if level == 0: yield at; return
    for i in range(used): yield from leaves(d, struct.unpack("<Q", d[at + 48 + 32 * i:at + 56 + 32 * i])[0])
def whole(path):
    """the whole recording: its start, its length in seconds, and its numbers (8 bytes each). The name of a file ends with its start and its length in seconds"""
    d = open(path, "rb").read(); assert d[:8] == b"\x89HDF\r\n\x1a\n", "not an HDF5 file"
    m = re.search(r"-(\d{9,10})-(\d+)\.hdf5$", path); assert m, "the name must end with -start-seconds.hdf5"
    first, long = int(m[1]), int(m[2]); assert struct.pack("<q", first) in d or struct.pack("<i", first) in d, "another start time"
    for m in re.finditer(rb"TREE\x01[\x00-\x02]", d):
        try: got = sorted(p for leaf in leaves(d, m.start()) for p in pieces(d, leaf))
        except (AssertionError, struct.error, zlib.error): continue
        if sum(len(p) for _, p in got) < long * RATE * 8: continue
        assert [f for f, _ in got] == [i * len(got[0][1]) // 8 for i in range(len(got))], "a piece is missing"
        return first, long, b"".join(p for _, p in got)
    raise SystemExit("no recording found in " + path)
def cut(recording, begin):
    """the 32 seconds from begin on, or nothing if the detector was off for a part of them"""
    first, long, d = recording; assert first <= begin and begin + 32 <= first + long, "these 32 seconds are not in the file"
    at = (begin - first) * RATE * 8; x = struct.unpack("<%dd" % N, d[at:at + N * 8])
    if any(v != v for v in x): return None
    assert all(abs(v) < 1e-15 for v in x) and max(map(abs, x)) > 1e-22, "these numbers are not a strain"
    return x
def strain(path, begin):
    x = cut(whole(path), begin); assert x, "the detector was off for a part of these 32 seconds"; return x
def text(name, gps, begin, found):
    """the data file of the lab"""
    out = ['%s:"%s"' % (det, base64.b64encode(struct.pack("<%df" % N, *x)).decode()) for det, x in found.items()]
    return "/* Real recordings of %s, 32 seconds from GPS time %d, 4096 numbers per second.\n   Unchanged, only stored more compactly (32-bit numbers, base64). H1 = Hanford, L1 = Livingston, V1 = Virgo.\n   Source: Gravitational Wave Open Science Center (gwosc.org), LIGO, Virgo and KAGRA, licence CC BY 4.0. */\n(typeof window!==\"undefined\"?window:globalThis).%s={start:%d,gps:%s,\n%s};\n" % (name, begin, name, begin, gps, ",\n".join(out))
if __name__ == "__main__":
    name, gps, begin, files = sys.argv[1], sys.argv[2], int(sys.argv[3]), dict(a.split("=", 1) for a in sys.argv[4:])
    print(text(name, gps, begin, {det: strain(f, begin) for det, f in files.items()}), end="")
