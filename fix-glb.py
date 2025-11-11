#!/usr/bin/env python3
import struct
import sys

def fix_glb(input_path, output_path):
    with open(input_path, 'rb') as f:
        data = f.read()

    # Read GLB header
    magic = data[0:4]
    version = struct.unpack('<I', data[4:8])[0]
    length = struct.unpack('<I', data[8:12])[0]

    if magic != b'glTF':
        print("Not a valid GLB file")
        return False

    # Read JSON chunk header
    json_length = struct.unpack('<I', data[12:16])[0]
    json_type = data[16:20]

    if json_type != b'JSON':
        print("Invalid JSON chunk")
        return False

    # Extract JSON data
    json_start = 20
    json_end = json_start + json_length
    json_data = data[json_start:json_end]

    # Find the actual end of JSON (closing brace)
    json_str = json_data.decode('utf-8', errors='ignore')
    actual_json_end = json_str.rfind('}') + 1

    if actual_json_end == 0:
        print("Could not find JSON closing brace")
        return False

    # Clean JSON and pad properly
    clean_json = json_str[:actual_json_end].encode('utf-8')

    # Pad to 4-byte boundary with spaces
    padding_needed = (4 - (len(clean_json) % 4)) % 4
    padded_json = clean_json + (b' ' * padding_needed)

    # Read BIN chunk
    bin_start = json_end
    bin_length = struct.unpack('<I', data[bin_start:bin_start+4])[0]
    bin_type = data[bin_start+4:bin_start+8]
    bin_data = data[bin_start+8:bin_start+8+bin_length]

    # Build new GLB
    new_length = 12 + 8 + len(padded_json) + 8 + len(bin_data)

    new_glb = bytearray()
    new_glb.extend(b'glTF')  # magic
    new_glb.extend(struct.pack('<I', 2))  # version
    new_glb.extend(struct.pack('<I', new_length))  # length

    # JSON chunk
    new_glb.extend(struct.pack('<I', len(padded_json)))
    new_glb.extend(b'JSON')
    new_glb.extend(padded_json)

    # BIN chunk
    new_glb.extend(struct.pack('<I', len(bin_data)))
    new_glb.extend(bin_type)
    new_glb.extend(bin_data)

    with open(output_path, 'wb') as f:
        f.write(new_glb)

    print(f"Fixed GLB saved to {output_path}")
    print(f"Original JSON length: {json_length}, New JSON length: {len(padded_json)}")
    return True

if __name__ == '__main__':
    input_file = 'public/models/tooth.glb'
    output_file = 'public/models/tooth-fixed.glb'

    if fix_glb(input_file, output_file):
        print("GLB file fixed successfully!")
    else:
        print("Failed to fix GLB file")
        sys.exit(1)
