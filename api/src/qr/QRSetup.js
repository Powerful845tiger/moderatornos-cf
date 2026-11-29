// Pattern and data placement methods of QRCode (split out of index.js, no behavior change).
var QRUtil = require('./QRUtil');
var QRBitBuffer = require('./QRBitBuffer');
var QRPolynomial = require('./QRPolynomial');
var QRRSBlock = require('./QRRSBlock');
var QR8bitByte = require('./QR8bitByte');

module.exports = {
  setupTimingPattern: function () {
    for (var r = 8; r < this.moduleCount - 8; r++) {
      if (this.modules[r][6] !== null) {
        continue;
      }
      this.modules[r][6] = r % 2 === 0;
    }

    for (var c = 8; c < this.moduleCount - 8; c++) {
      if (this.modules[6][c] !== null) {
        continue;
      }
      this.modules[6][c] = c % 2 === 0;
    }
  },

  setupPositionAdjustPattern: function () {
    var pos = QRUtil.getPatternPosition(this.typeNumber);

    for (var i = 0; i < pos.length; i++) {
      for (var j = 0; j < pos.length; j++) {
        var row = pos[i];
        var col = pos[j];

        if (this.modules[row][col] !== null) {
          continue;
        }

        for (var r = -2; r <= 2; r++) {
          for (var c = -2; c <= 2; c++) {
            if (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0)) {
              this.modules[row + r][col + c] = true;
            } else {
              this.modules[row + r][col + c] = false;
            }
          }
        }
      }
    }
  },

  setupTypeNumber: function (test) {
    var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
    var mod;

    for (var i = 0; i < 18; i++) {
      mod = !test && ((bits >> i) & 1) === 1;
      this.modules[Math.floor(i / 3)][(i % 3) + this.moduleCount - 8 - 3] = mod;
    }

    for (var x = 0; x < 18; x++) {
      mod = !test && ((bits >> x) & 1) === 1;
      this.modules[(x % 3) + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
    }
  },

  setupTypeInfo: function (test, maskPattern) {
    var data = (this.errorCorrectLevel << 3) | maskPattern;
    var bits = QRUtil.getBCHTypeInfo(data);
    var mod;

    // vertical
    for (var v = 0; v < 15; v++) {
      mod = !test && ((bits >> v) & 1) === 1;

      if (v < 6) {
        this.modules[v][8] = mod;
      } else if (v < 8) {
        this.modules[v + 1][8] = mod;
      } else {
        this.modules[this.moduleCount - 15 + v][8] = mod;
      }
    }

    // horizontal
    for (var h = 0; h < 15; h++) {
      mod = !test && ((bits >> h) & 1) === 1;

      if (h < 8) {
        this.modules[8][this.moduleCount - h - 1] = mod;
      } else if (h < 9) {
        this.modules[8][15 - h - 1 + 1] = mod;
      } else {
        this.modules[8][15 - h - 1] = mod;
      }
    }

    // fixed module
    this.modules[this.moduleCount - 8][8] = !test;
  },

  mapData: function (data, maskPattern) {
    var inc = -1;
    var row = this.moduleCount - 1;
    var bitIndex = 7;
    var byteIndex = 0;

    for (var col = this.moduleCount - 1; col > 0; col -= 2) {
      if (col === 6) col--;

      while (true) {
        for (var c = 0; c < 2; c++) {
          if (this.modules[row][col - c] === null) {
            var dark = false;

            if (byteIndex < data.length) {
              dark = ((data[byteIndex] >>> bitIndex) & 1) === 1;
            }

            var mask = QRUtil.getMask(maskPattern, row, col - c);

            if (mask) {
              dark = !dark;
            }

            this.modules[row][col - c] = dark;
            bitIndex--;

            if (bitIndex === -1) {
              byteIndex++;
              bitIndex = 7;
            }
          }
        }

        row += inc;

        if (row < 0 || this.moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }
  },
};
