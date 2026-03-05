#!/usr/bin/env python
"""KBProIDE esptool launcher that ships with a vendored esptool package."""
import os
import sys


def _ensure_site_packages():
    here = os.path.abspath(os.path.dirname(__file__))
    vendor_dir = os.path.join(here, "esptool_py")
    if vendor_dir not in sys.path:
        sys.path.insert(0, vendor_dir)


def main():
    _ensure_site_packages()
    from esptool import main as esptool_main

    return esptool_main()


if __name__ == "__main__":
    sys.exit(main())
