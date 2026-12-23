#!/usr/bin/env python3
"""Restore the exact original files from a compact Al-Mamoon site bundle.
Uses only Python 3 standard library; rejects unsafe paths or altered bytes.
"""
import argparse
import hashlib
import json
import os
import stat
import sys
import zipfile
from pathlib import Path, PurePosixPath
from zipfile import ZIP_DEFLATED

MANIFEST = "__almamoon_manifest__.json"
FORMAT = "almamoon-compact-v1"
MAX_UNPACKED = 250_000_000

def safe_path(value):
    if not isinstance(value, str) or not value or "\\" in value or "\x00" in value:
        raise ValueError("Invalid archive path")
    path = PurePosixPath(value)
    if path.is_absolute() or ":" in value or any(part in ("", ".", "..") for part in value.split("/")):
        raise ValueError(f"Unsafe archive path: {value}")
    if value == MANIFEST or path.parts[0] in (".git", ".github"):
        raise ValueError(f"Reserved archive path: {value}")
    return path

def digest(data):
    return hashlib.sha256(data).hexdigest()

def restore(bundle, destination, mode="public"):
    destination = Path(destination)
    if destination.exists():
        if not destination.is_dir() or destination.is_symlink() or any(destination.iterdir()):
            raise ValueError("Destination must be a new or empty directory")
    with zipfile.ZipFile(bundle) as archive:
        names = archive.namelist()
        if len(names) != len(set(names)) or MANIFEST not in names:
            raise ValueError("Missing manifest or duplicate archive entries")
        if sum(x.file_size for x in archive.infolist()) > MAX_UNPACKED:
            raise ValueError("Archive exceeds the supported unpacked size")
        manifest = json.loads(archive.read(MANIFEST))
        if manifest.get("format") != FORMAT:
            raise ValueError("Unsupported archive format")
        entries = manifest["files"]
        if not isinstance(entries, list) or not entries:
            raise ValueError("Manifest is empty")
        listed = [entry["path"] for entry in entries]
        if len(listed) != len(set(listed)) or len({n.casefold() for n in listed}) != len(listed):
            raise ValueError("Manifest contains conflicting filenames")
        if set(names) != set(listed) | {MANIFEST}:
            raise ValueError("Archive files do not match the manifest")
        public = {entry["path"] for entry in entries if entry["public"] is True}
        for mandatory in ("index.html", "404.html", "admin.html", "supabase-config.js", "robots.txt", "sitemap.xml"):
            if mandatory not in public:
                raise ValueError(f"Public site is missing {mandatory}")
        # Validate every entry, including the nonpublic source files, BEFORE writing.
        verified = []
        for entry in entries:
            name = entry["path"]
            path = safe_path(name)
            info = archive.getinfo(name)
            if info.is_dir() or stat.S_ISLNK(info.external_attr >> 16):
                raise ValueError(f"Unsupported archive entry: {name}")
            if not isinstance(entry["public"], bool):
                raise ValueError(f"Invalid public indicator: {name}")
            data = archive.read(name)
            if len(data) != entry["size"] or digest(data) != entry["sha256"]:
                raise ValueError(f"Integrity check failed: {name}")
            if mode == "full" or entry["public"]:
                verified.append((path, entry))
        destination.mkdir(parents=True, exist_ok=True)
        for path, entry in verified:
            target = destination.joinpath(*path.parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(archive.read(entry["path"]))
            if digest(target.read_bytes()) != entry["sha256"]:
                raise ValueError(f"Restored file failed verification: {path}")
        html_count = sum(path.suffix == ".html" for path, _ in verified)
        print(f"Verified {len(entries)} original files. Restored {len(verified)} files ({html_count} HTML) in {mode} mode.")
        return len(verified)

def repack(bundle, source, output, new_public):
    """Build a replacement bundle from a fully restored and edited source folder."""
    source = Path(source)
    output = Path(output)
    if output.exists():
        raise ValueError("New bundle already exists; choose another output path")
    if not source.is_dir() or source.is_symlink():
        raise ValueError("Source must be a fully restored folder")
    with zipfile.ZipFile(bundle) as previous:
        old = json.loads(previous.read(MANIFEST))
    original = {entry["path"]: entry for entry in old["files"]}
    if old.get("format") != FORMAT:
        raise ValueError("Unsupported original archive format")
    added = set(new_public)
    for name in added:
        safe_path(name)
        if Path(name).suffix.lower() not in {
            ".html", ".css", ".js", ".svg", ".webp", ".png", ".jpg",
            ".jpeg", ".gif", ".ico", ".woff", ".woff2", ".mp4", ".xml"
        }:
            raise ValueError(f"New public file needs an approved web format: {name}")
    required = set(original) | added
    data = {}
    entries = []
    # Take only explicitly enumerated files. Newly created unrelated or private
    # files in the working directory are never added silently.
    for name in sorted(required):
        path = safe_path(name)
        local = source.joinpath(*path.parts)
        if not local.is_file() or local.is_symlink():
            raise ValueError(f"Expected source file missing or symlink: {name}")
        if local.resolve().is_relative_to(source.resolve()) is False:
            raise ValueError(f"Source file escapes the folder: {name}")
        value = local.read_bytes()
        data[name] = value
        entries.append({"path": name, "size": len(value), "sha256": digest(value),
                        "public": original[name]["public"] if name in original else True})
    with zipfile.ZipFile(output, "w", ZIP_DEFLATED, compresslevel=9) as z:
        for name, value in data.items():
            z.writestr(name, value)
        z.writestr(MANIFEST, json.dumps({"format": FORMAT, "source": output.name,
                                      "files": entries}, ensure_ascii=False, separators=(",", ":")))
    print(f"Created replacement bundle with {len(entries)} files: {output}")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bundle", default="site-content.zip")
    parser.add_argument("--output", default="_site")
    parser.add_argument("--full", action="store_true", help="Restore all original files for offline recovery.")
    parser.add_argument("--repack-from", help="Repack an edited folder from a previous --full restore.")
    parser.add_argument("--new-bundle", help="Output ZIP for --repack-from; must not exist.")
    parser.add_argument("--public-add", action="append", default=[], help="Explicit path of a new public file; repeat as needed.")
    args = parser.parse_args()
    try:
        if args.repack_from:
            if not args.new_bundle:
                raise ValueError("--repack-from requires --new-bundle")
            repack(args.bundle, args.repack_from, args.new_bundle, args.public_add)
        else:
            restore(args.bundle, args.output, "full" if args.full else "public")
    except (OSError, ValueError, KeyError, TypeError, zipfile.BadZipFile) as error:
        print(f"Restore failed: {error}", file=sys.stderr)
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())
