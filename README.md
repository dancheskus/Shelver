# Shelver

A free file manager and workspace organizer for Mac that can replace Finder.

[**Website**](https://getshelver.com/) · [**Download**](https://github.com/dancheskus/Shelver/releases/latest) · [**Report a problem**](https://github.com/dancheskus/Shelver/issues)

![Shelver](https://getshelver.com/og-en.png)

This repository holds Shelver's website and its releases. The source code isn't public.

## What it does

- Tabs, an address bar, two folders side by side in one window, seven views, filters in every column.
- Takes over from Finder with one switch: “Show in Finder” in other apps, and the desktop with zones for icons.
- Writes to NTFS disks, and formats disks as NTFS, exFAT and FAT32.
- Sends music, films, books and audiobooks to an iPhone or iPad, into Music, TV and Books, and converts
  what the device can't open (MKV, FLAC, FB2, MOBI and others).
- Edits the tags, covers and lyrics of music files.
- Opens SSH servers and shared folders, and archives as if they were folders.
- Arranges the windows of any app, renames files in batches, shows what takes up the disk.
- Finder's keyboard shortcuts or Windows ones.

## Installation

Shelver is in beta, and during the beta all of it is free. After the beta the basic features stay free.
It needs a Mac with Apple silicon and macOS 26 or later. It speaks English and Russian.

1. Download `Shelver-<version>.zip` from [Releases](https://github.com/dancheskus/Shelver/releases/latest),
   unzip it and move `Shelver.app` to Applications.
2. Open it. macOS asks once whether to open an app downloaded from the internet: click “Open”. Shelver is
   signed with a Developer ID and notarized by Apple.
3. The setup assistant takes it from there. After that Shelver updates itself.

## Third-party software

Shelver uses these programs and libraries, each under its own licence. Those marked with * aren't in the app:
Shelver downloads them from its release when they are first needed.

- [7-Zip](https://www.7-zip.org) 26.06 (`7zz`), unmodified, under the GNU LGPL with the unRAR
  restriction. [Its source](https://github.com/ip7z/7zip/releases/tag/26.06).
- [rclone](https://rclone.org)* 1.76.0, modified, under the MIT licence.
- [OpenSSH](https://www.openssh.com/portable.html)* 10.6p2 (`sftp-server`), under its BSD-style licence.
- [ntfs-3g](https://github.com/tuxera/ntfs-3g) 2026.12.17 (`shelver-ntfs`, `shelver-mkntfs`), modified, under the
  GNU GPL, version 2 or later. The complete source is `shelver-ntfs-source-<version>.tar.gz` in each release.
- [FFmpeg](https://ffmpeg.org)* 9.1, modified, under the GNU LGPL, version 2.1 or later, with
  [dav1d](https://code.videolan.org/videolan/dav1d) 1.5.5 inside, under the BSD licence. The complete source of
  both is `shelver-ffmpeg-source-<version>.tar.gz` in each release.
- [TagLib](https://taglib.org) 2.3.2, unmodified, under the Mozilla Public License 1.1.
  [Its source](https://github.com/taglib/taglib/releases/download/v2.3.2/taglib-2.3.2.tar.gz).
- Part of the code that sends media to an iPhone is based on [rustunes](https://github.com/fbiba/rustunes), under
  the MIT licence.
