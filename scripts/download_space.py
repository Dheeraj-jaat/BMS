"""Conservative additional disk budget for resumable, verified model downloads."""
import hashlib

CHUNK_SIZE = 4 * 1024 * 1024

def required_space(destination, items, verified=(), reserve=4 * 1024**3):
    remaining = largest = 0
    for item in items:
        name, size = item['rfilename'], item['size']
        if name in verified:
            continue
        staged = destination / '.ranges' / hashlib.sha256(name.encode()).hexdigest()
        reusable = 0
        for index, start in enumerate(range(0, size, CHUNK_SIZE)):
            part = staged / str(index)
            length = min(CHUNK_SIZE, size - start)
            if part.is_file() and not part.is_symlink() and part.stat().st_size == length:
                reusable += length
        remaining += size - reusable
        largest = max(largest, size)  # assembling and range files coexist
    return reserve + remaining + largest
