# Third-party notices

[Português](TERCEIROS.md) · **English**

## Saimo TV

This project modifies the Saimo TV app for Samsung on the user's own computer. It works on the
official `SaimoTV-Samsung.wgt` package, published at
[github.com/SaimoTV/saimo-downloads](https://github.com/SaimoTV/saimo-downloads/releases).

The app's code is **not** in this repository. The only parts of it here are small excerpts of
`saimo-tv.js` from version 3.6.1, used as anchors for the fixes (the `patches/` folder), and the
text that replaces them.

The source code of the Saimo TV app for TVs is at
[github.com/SaimoTV/Saimo-Site](https://github.com/SaimoTV/Saimo-Site) (the `tv-native`
folder), under this license:

```
MIT License

Copyright (c) 2025-2026 Saimo TV

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The same license adds that the third-party libraries included in the Saimo TV packages are
covered by their own licenses. The excerpts used here come from Saimo TV's own code (navigation,
screens and windows), not from those libraries.

This project is not affiliated with, sponsored by or endorsed by Saimo TV.

## Samsung and Tizen

Users of this project install Tizen Studio separately; no part of it is included here. Samsung is
a trademark of Samsung Electronics. Tizen is a trademark of The Linux Foundation.
